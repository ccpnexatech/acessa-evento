-- No dia do evento, quem vai chama a equipe ou manda uma mensagem, e quem está na portaria responde (feature 15, ADR 0061).

create table chamado (
  id             uuid primary key default uuid_v7(),
  evento_id      uuid not null references evento (id) on delete cascade,
  pessoa_id      uuid not null references pessoa (id) on delete cascade,
  -- Onde a pessoa espera. Nulo: ela só mandou mensagem.
  lugar          text check (length(lugar) between 2 and 80),
  -- O que ajuda a pessoa, mandado por ela neste chamado. É dado de saúde: some assim que o chamado termina.
  ajudas         text[] not null default '{}' check (cardinality(ajudas) <= 10),
  situacao       text not null default 'esperando' check (situacao in ('esperando', 'a_caminho', 'resolvido')),
  quem_vai       uuid references pessoa (id) on delete set null,
  criado_em      timestamptz not null default now(),
  movimentado_em timestamptz not null default now()
);
-- Uma conversa aberta por pessoa em cada evento.
create unique index chamado_aberto on chamado (evento_id, pessoa_id) where situacao <> 'resolvido';
create index chamado_da_pessoa on chamado (pessoa_id);

create table chamado_mensagem (
  id          uuid primary key default uuid_v7(),
  chamado_id  uuid not null references chamado (id) on delete cascade,
  da_equipe   boolean not null,
  texto       text not null check (length(texto) between 1 and 500),
  criada_em   timestamptz not null default clock_timestamp()
);
create index chamado_mensagem_ordem on chamado_mensagem (chamado_id, criada_em);

create or replace function atende_chamados(evento uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select tem_papel(evento, array['admin', 'credenciamento', 'operacao'])
$$;
revoke all on function atende_chamados(uuid) from public;
grant execute on function atende_chamados(uuid) to app_api;

alter table chamado enable row level security;
alter table chamado_mensagem enable row level security;
create policy chamado_ler on chamado for select to app_api using (pessoa_id = app_pessoa_id() or atende_chamados(evento_id));
create policy chamado_mensagem_ler on chamado_mensagem for select to app_api using (exists (select 1 from chamado c where c.id = chamado_id));
revoke all on chamado, chamado_mensagem from public;
grant select on chamado, chamado_mensagem to app_api;

-- Abre a conversa da pessoa com a equipe, ou devolve a que já está aberta. Só com ingresso e nos dias do evento. Uso interno.
create or replace function abrir_chamado(alvo uuid) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare aberto uuid; hoje date := (now() at time zone 'America/Fortaleza')::date;
begin
  if not exists (select 1 from ingresso i where i.evento_id = alvo and i.pessoa_id = app_pessoa_id() and i.cancelado_em is null) then
    raise exception 'só quem tem ingresso chama a equipe do evento' using errcode = '42501';
  end if;
  if not exists (select 1 from evento e where e.id = alvo and e.situacao <> 'cancelado' and hoje between e.inicio and e.fim) then
    raise exception 'a equipe atende por aqui nos dias do evento' using errcode = '23514';
  end if;
  insert into chamado (evento_id, pessoa_id) values (alvo, app_pessoa_id())
    on conflict (evento_id, pessoa_id) where situacao <> 'resolvido' do update set movimentado_em = now() returning id into aberto;
  return aberto;
end $$;
revoke all on function abrir_chamado(uuid) from public;

create or replace function chamar_equipe(alvo uuid, onde text, o_que_ajuda text[]) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare aberto uuid := abrir_chamado(alvo);
begin
  update chamado set lugar = onde, ajudas = o_que_ajuda, situacao = 'esperando', quem_vai = null, criado_em = now() where id = aberto;
end $$;

create or replace function escrever_para_equipe(alvo uuid, o_que text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare aberto uuid := abrir_chamado(alvo);
begin
  if (select count(*) from chamado_mensagem m where m.chamado_id = aberto and not m.da_equipe and m.criada_em > now() - interval '1 minute') >= 10 then
    raise exception 'espere um pouco antes de mandar outra mensagem' using errcode = '23514';
  end if;
  insert into chamado_mensagem (chamado_id, da_equipe, texto) values (aberto, false, o_que);
end $$;

-- "Já me acharam" ou "Não preciso mais".
create or replace function encerrar_meu_chamado(alvo uuid) returns void
language sql security definer set search_path = public, pg_temp as $$
  update chamado set situacao = 'resolvido', ajudas = '{}', movimentado_em = now() where evento_id = alvo and pessoa_id = app_pessoa_id() and situacao <> 'resolvido'
$$;

-- "Eu vou", "Passar para outra pessoa" e "Já achei".
create or replace function atender_chamado(alvo uuid, nova text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare c chamado;
begin
  select * into c from chamado where id = alvo and atende_chamados(evento_id) for update;
  if not found then raise exception 'só a equipe do evento atende' using errcode = '42501'; end if;
  if c.situacao = 'resolvido' then raise exception 'este chamado já terminou' using errcode = '23514'; end if;
  if nova = 'a_caminho' and c.quem_vai is not null and c.quem_vai <> app_pessoa_id() then
    raise exception 'outra pessoa da equipe já está indo' using errcode = '23514';
  end if;
  update chamado set situacao = nova, ajudas = case when nova = 'resolvido' then '{}' else ajudas end, quem_vai = case when nova = 'a_caminho' then app_pessoa_id() when nova = 'resolvido' then quem_vai end, movimentado_em = now() where id = alvo;
end $$;

create or replace function responder_chamado(alvo uuid, o_que text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not exists (select 1 from chamado c where c.id = alvo and c.situacao <> 'resolvido' and atende_chamados(c.evento_id)) then
    raise exception 'só a equipe do evento responde, enquanto o chamado está aberto' using errcode = '42501';
  end if;
  insert into chamado_mensagem (chamado_id, da_equipe, texto) values (alvo, true, o_que);
  update chamado set movimentado_em = now() where id = alvo;
end $$;

-- O chamado aberto da pessoa: quem vai até ela aparece só pelo primeiro nome.
create or replace function meu_chamado(alvo uuid) returns table (id uuid, lugar text, situacao text, quem_vai text)
language sql stable security definer set search_path = public, pg_temp as $$
  select c.id, c.lugar, c.situacao, split_part(p.nome_cracha, ' ', 1) from chamado c left join pessoa p on p.id = c.quem_vai
  where c.evento_id = alvo and c.pessoa_id = app_pessoa_id() and c.situacao <> 'resolvido'
$$;

-- Quem espera pela equipe: primeiro quem chamou há mais tempo. Mensagem já respondida sai da lista.
create or replace function chamados_do_evento(alvo uuid)
returns table (id uuid, nome text, lugar text, ajudas text[], situacao text, sou_eu boolean, quem_vai text, desde timestamptz, mensagem text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not atende_chamados(alvo) then raise exception 'só a equipe do evento vê os chamados' using errcode = '42501'; end if;
  return query
    select c.id, coalesce(p.nome_cracha, 'Sem nome'), c.lugar, c.ajudas, c.situacao, c.quem_vai is not distinct from app_pessoa_id(), split_part(q.nome_cracha, ' ', 1),
           case when c.lugar is null then u.criada_em else c.criado_em end, case when not u.da_equipe then u.texto end
    from chamado c join pessoa p on p.id = c.pessoa_id left join pessoa q on q.id = c.quem_vai
    left join lateral (select m.texto, m.da_equipe, m.criada_em from chamado_mensagem m where m.chamado_id = c.id order by m.criada_em desc limit 1) u on true
    where c.evento_id = alvo and c.situacao <> 'resolvido' and (c.lugar is not null or not u.da_equipe)
    order by c.situacao = 'a_caminho', 8 limit 100;
end $$;

-- Onde a pessoa pode estar: as entradas e as salas do evento.
create or replace function lugares_do_evento(alvo uuid) returns table (nome text)
language sql stable security definer set search_path = public, pg_temp as $$
  select l.nome from (
    select p.nome, 0 as ordem from ponto_leitura p where p.evento_id = alvo and p.ativo and p.modo = 'entrada_unica'
    union select s.nome, 1 from sala s where s.evento_id = alvo) l
  where evento_visivel(alvo) group by l.nome order by min(l.ordem), l.nome limit 20
$$;

-- A conversa fica até 30 dias depois do evento; depois é apagada. Roda na manutenção.
create or replace function expurgar_chamados() returns integer
language sql security definer set search_path = public, pg_temp as $$
  with apagados as (delete from chamado c using evento e where e.id = c.evento_id and e.fim < current_date - 30 returning 1)
  select count(*)::int from apagados
$$;

revoke all on function chamar_equipe(uuid, text, text[]), escrever_para_equipe(uuid, text), encerrar_meu_chamado(uuid), atender_chamado(uuid, text),
  responder_chamado(uuid, text), meu_chamado(uuid), chamados_do_evento(uuid), lugares_do_evento(uuid), expurgar_chamados() from public;
grant execute on function chamar_equipe(uuid, text, text[]), escrever_para_equipe(uuid, text), encerrar_meu_chamado(uuid), atender_chamado(uuid, text),
  responder_chamado(uuid, text), meu_chamado(uuid), chamados_do_evento(uuid), lugares_do_evento(uuid), expurgar_chamados() to app_api;
