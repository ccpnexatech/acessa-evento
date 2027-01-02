-- Montar o evento como no quadro aprovado (ADR 0060): o evento nasce só com o nome,
-- e as peças (cupom, lotes, expositores...) ficam guardadas uma por uma. Só acrescenta.

-- O rascunho existe antes de ter dia e lugar. Enquanto falta, a data e o lugar guardados são provisórios.
alter table evento
  add column sem_dia boolean not null default false,
  add column sem_lugar boolean not null default false,
  add column transmissao text check (transmissao ~ '^https://' and length(transmissao) <= 300),
  add column pecas text[] not null default '{}' check (pecas <@ array['programacao', 'salas', 'percursos', 'palestrantes', 'expositores',
    'patrocinadores', 'trabalhos', 'lotes', 'cupom', 'espera', 'perguntas', 'idade', 'kit', 'equipe', 'certificado', 'opiniao']::text[]),
  -- Só o que foi mudado em relação ao que já vem ligado: "cupom.1=sim", "idade.escolha=2".
  add column ajustes text[] not null default '{}' check (cardinality(ajustes) <= 80),
  add constraint evento_aberto_tem_dia_e_lugar check (not publicado or not (sem_dia or sem_lugar));
grant insert (sem_dia, sem_lugar, transmissao, pecas, ajustes), update (sem_dia, sem_lugar, transmissao, pecas, ajustes) on evento to app_api;

alter table evento drop constraint evento_recursos_oferecidos_check;
alter table evento add constraint evento_recursos_oferecidos_check check (recursos_oferecidos <@
  array['libras', 'legenda', 'audiodescricao', 'acesso_sem_degraus', 'banheiro_acessivel', 'lugar_calmo']::text[]);

-- Quem já tem programação, salas ou gente falando vê essas peças ligadas.
update evento e set pecas = array_remove(array[
  case when exists (select 1 from atividade a where a.evento_id = e.id) then 'programacao' end,
  case when exists (select 1 from sala s where s.evento_id = e.id) then 'salas' end,
  case when exists (select 1 from percurso p where p.evento_id = e.id) then 'percursos' end,
  case when exists (select 1 from palestrante p where p.evento_id = e.id) then 'palestrantes' end,
  case when exists (select 1 from patrocinador p where p.evento_id = e.id) then 'patrocinadores' end,
  case when exists (select 1 from retirada_kit k where k.evento_id = e.id) then 'kit' end,
  case when e.idade_minima is not null then 'idade' end,
  case when e.horas_certificado is not null then 'certificado' end], null);

-- Uma sala pode existir antes de alguém dizer onde fica.
alter table sala alter column local drop not null;

alter table palestrante add column situacao text not null default 'pronto' check (situacao in ('pronto', 'convite_enviado', 'falta_convidar'));

-- Quem fala em cada atividade chega pronto na própria atividade; a tabela de ligação acompanha.
alter table atividade add column quem_fala uuid[] not null default '{}' check (cardinality(quem_fala) <= 20);
update atividade a set quem_fala = coalesce((select array_agg(ap.palestrante_id order by ap.ordem) from atividade_palestrante ap where ap.atividade_id = a.id), '{}');
create or replace function atividade_ligar_quem_fala() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if tg_op = 'UPDATE' and new.quem_fala is not distinct from old.quem_fala then return new; end if;
  if tg_op = 'INSERT' and cardinality(new.quem_fala) = 0 then return new; end if;
  delete from atividade_palestrante where atividade_id = new.id;
  insert into atividade_palestrante (atividade_id, palestrante_id, ordem)
    select new.id, p.id, min(f.ordem) from unnest(new.quem_fala) with ordinality f(pessoa, ordem)
    join palestrante p on p.id = f.pessoa and p.evento_id = new.evento_id group by p.id;
  return new;
end $$;
create trigger atividade_ligar_quem_fala after insert or update of quem_fala on atividade
  for each row execute function atividade_ligar_quem_fala();

-- Um item de uma peça: até três textos e uma escolha, como a folha pergunta.
create table item_da_peca (
  id         uuid primary key default uuid_v7(),
  evento_id  uuid not null references evento (id) on delete cascade,
  peca       text not null check (peca in ('expositores', 'trabalhos', 'lotes', 'cupom', 'perguntas', 'opiniao')),
  primeiro   text not null check (length(primeiro) between 2 and 90),
  segundo    text check (length(segundo) <= 90),
  terceiro   text check (length(terceiro) <= 90),
  escolha    text not null check (length(escolha) between 2 and 40),
  criado_em  timestamptz not null default now()
);
create index item_da_peca_evento on item_da_peca (evento_id, peca);
alter table item_da_peca enable row level security;
create policy item_da_peca_ler on item_da_peca for select to app_api using (tem_papel(evento_id, array['admin', 'conteudo', 'comercial', 'financeiro']));
create policy item_da_peca_gerir on item_da_peca for all to app_api
  using (tem_papel(evento_id, array['admin', 'conteudo', 'comercial'])) with check (tem_papel(evento_id, array['admin', 'conteudo', 'comercial']));
revoke all on item_da_peca from public;
grant select, insert, update, delete on item_da_peca to app_api;

-- O público vê só o nome, o estande e quem fez; nunca contrato, cupom nem pergunta.
create or replace function expositores_do_evento(alvo uuid) returns table (nome text, estande text)
language sql stable security definer set search_path = public, pg_temp as $$
  select i.primeiro, i.segundo from item_da_peca i join evento e on e.id = i.evento_id
  where i.evento_id = alvo and i.peca = 'expositores' and 'expositores' = any (e.pecas) and not ('expositores.0=nao' = any (e.ajustes)) and evento_visivel(alvo)
  order by i.criado_em
$$;
revoke all on function expositores_do_evento(uuid), atividade_ligar_quem_fala() from public;
grant execute on function expositores_do_evento(uuid) to app_api;

create or replace function exigir_dia_e_lugar() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if (new.sem_dia or new.sem_lugar) and ((new.publicado and not old.publicado) or (new.conferencia_pedida_em is not null and old.conferencia_pedida_em is null)) then
    raise exception 'falta dizer o dia e o lugar' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger exigir_dia_e_lugar before update of conferencia_pedida_em, publicado on evento for each row execute function exigir_dia_e_lugar();
