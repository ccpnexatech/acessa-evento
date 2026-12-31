-- Picote (ADR 0056): o que faltava para quem vai ao evento. Só acrescenta:
-- arte e situação do evento, salvos, lista de espera, desistência, denúncia,
-- avisos lidos, opinião e certificado.

alter table evento
  -- Arte do ingresso, desenhada no app; nula = a arte padrão do tipo do evento.
  add column arte text check (arte in (
    'libras', 'cinema', 'feira', 'pixel', 'cordel', 'corrida', 'forro', 'arcos',
    'livros', 'conversa', 'quadros', 'barras', 'bola', 'aneis')),
  add column situacao text not null default 'confirmado' check (situacao in ('confirmado', 'adiado', 'cancelado')),
  add column situacao_motivo text check (length(situacao_motivo) between 3 and 200),
  add column situacao_em timestamptz,
  add column inicio_anterior date,
  add column idade_minima smallint check (idade_minima between 1 and 21),
  add column menor_com_responsavel boolean not null default false,
  add column horas_certificado smallint check (horas_certificado between 1 and 999);
grant insert (arte), update (arte, idade_minima, menor_com_responsavel, horas_certificado) on evento to app_api;

create table evento_salvo (
  pessoa_id  uuid not null references pessoa (id) on delete cascade,
  evento_id  uuid not null references evento (id) on delete cascade,
  criado_em  timestamptz not null default now(),
  primary key (pessoa_id, evento_id)
);
alter table evento_salvo enable row level security;
create policy salvo_proprio on evento_salvo for all to app_api
  using (pessoa_id = app_pessoa_id()) with check (pessoa_id = app_pessoa_id() and evento_visivel(evento_id));
revoke all on evento_salvo from public;
grant select, insert, delete on evento_salvo to app_api;

-- Lista de espera. Quem é chamado tem um dia para responder, com a vaga presa.
create table lista_espera (
  pessoa_id         uuid not null references pessoa (id) on delete cascade,
  evento_id         uuid not null references evento (id) on delete cascade,
  criada_em         timestamptz not null default clock_timestamp(),
  tipo_ingresso_id  uuid references tipo_ingresso (id) on delete cascade,
  chamada_ate       timestamptz,
  avisada_em        timestamptz,
  primary key (pessoa_id, evento_id),
  check ((tipo_ingresso_id is null) = (chamada_ate is null))
);
create index lista_espera_ordem on lista_espera (evento_id, criada_em) where chamada_ate is null;
alter table lista_espera enable row level security;
create policy espera_propria on lista_espera for select to app_api using (pessoa_id = app_pessoa_id());
revoke all on lista_espera from public;
grant select on lista_espera to app_api;

-- A vaga que sobrou vai para o próximo da lista; sem lista, volta para a venda. Uso interno.
create or replace function passar_vaga(tipo uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  update lista_espera l set tipo_ingresso_id = tipo, chamada_ate = now() + interval '1 day', avisada_em = null
  where (l.pessoa_id, l.evento_id) = (
    select p.pessoa_id, p.evento_id from lista_espera p
    where p.evento_id = (select t.evento_id from tipo_ingresso t where t.id = tipo) and p.chamada_ate is null
    order by p.criada_em limit 1 for update skip locked);
  if not found then
    update tipo_ingresso set ocupadas = greatest(ocupadas - 1, 0) where id = tipo;
  end if;
end $$;

-- Quem foi chamado e não respondeu a tempo sai, e a vaga segue. Uso interno.
create or replace function vencer_chamadas(evento uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare vencida record;
begin
  for vencida in delete from lista_espera l where l.evento_id = evento and l.chamada_ate < now() returning l.tipo_ingresso_id loop
    perform passar_vaga(vencida.tipo_ingresso_id);
  end loop;
end $$;

-- Manutenção de hora em hora: a vaga não fica presa só porque ninguém abriu a página.
create or replace function vencer_esperas() returns integer
language plpgsql security definer set search_path = public, pg_temp as $$
declare vencido record; quantas integer := 0;
begin
  for vencido in select distinct evento_id from lista_espera where chamada_ate < now() loop
    perform vencer_chamadas(vencido.evento_id);
    quantas := quantas + 1;
  end loop;
  return quantas;
end $$;

create or replace function minha_espera(evento uuid)
returns table (posicao integer, chamada_ate timestamptz, tipo_ingresso_id uuid)
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform vencer_chamadas(evento);
  return query
    select case when l.chamada_ate is null then (
             select count(*)::int from lista_espera a
             where a.evento_id = evento and a.chamada_ate is null and a.criada_em <= l.criada_em) else 0 end,
           l.chamada_ate, l.tipo_ingresso_id
    from lista_espera l where l.evento_id = evento and l.pessoa_id = app_pessoa_id();
end $$;

create or replace function entrar_na_espera(evento uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if app_pessoa_id() is null or not evento_visivel(evento) then
    raise exception 'sem pessoa no contexto' using errcode = '42501';
  end if;
  if not exists (select 1 from evento e where e.id = evento and e.inscricoes_abertas and e.situacao <> 'cancelado') then
    raise exception 'as inscrições deste evento estão fechadas' using errcode = '23514';
  end if;
  if exists (select 1 from ingresso i where i.evento_id = evento and i.pessoa_id = app_pessoa_id() and i.cancelado_em is null) then
    raise exception 'você já tem ingresso para este evento' using errcode = '23514';
  end if;
  if exists (select 1 from tipo_ingresso t where t.evento_id = evento and t.ocupadas < t.vagas) then
    raise exception 'ainda há vagas: garanta o seu ingresso' using errcode = '23514';
  end if;
  insert into lista_espera (pessoa_id, evento_id) values (app_pessoa_id(), evento) on conflict do nothing;
end $$;

create or replace function sair_da_espera(evento uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare presa uuid;
begin
  delete from lista_espera l where l.evento_id = evento and l.pessoa_id = app_pessoa_id() returning l.tipo_ingresso_id into presa;
  if presa is not null then perform passar_vaga(presa); end if;
end $$;

-- Quem foi chamado usa a vaga presa em vez de disputar outra.
create or replace function usar_chamada(tipo uuid) returns boolean
language sql security definer set search_path = public, pg_temp as $$
  with usada as (
    delete from lista_espera l where l.pessoa_id = app_pessoa_id() and l.tipo_ingresso_id = tipo and l.chamada_ate >= now() returning 1)
  select exists (select 1 from usada)
$$;

-- Chamadas que ainda não viraram e-mail. O endereço sai cifrado; só a API tem a chave.
create or replace function chamadas_a_avisar()
returns table (email_cifrado bytea, evento text, chamada_ate timestamptz)
language sql security definer set search_path = public, pg_temp as $$
  with novas as (
    update lista_espera l set avisada_em = now()
    where l.chamada_ate > now() and l.avisada_em is null returning l.pessoa_id, l.evento_id, l.chamada_ate)
  select p.email_cifrado, e.nome, n.chamada_ate from novas n
  join pessoa p on p.id = n.pessoa_id join evento e on e.id = n.evento_id
$$;

-- Desistir: ingresso de graça até o evento acabar; pago, até 7 dias da compra ou do adiamento.
alter table pedido drop constraint pedido_status_check;
alter table pedido add constraint pedido_status_check check (status in ('pendente', 'aprovado', 'recusado', 'devolvido'));

-- Tira o ingresso de uso, marca o pedido e passa a vaga. Uso interno: quem chama confere a permissão.
create or replace function cancelar_ingresso(alvo uuid) returns integer
language plpgsql security definer set search_path = public, pg_temp as $$
declare i ingresso; valor integer;
begin
  update ingresso set cancelado_em = now() where id = alvo and cancelado_em is null returning * into i;
  if not found then
    raise exception 'este ingresso já foi cancelado' using errcode = '23514';
  end if;
  update pedido set status = 'devolvido', atualizado_em = now() where id = i.pedido_id returning valor_centavos into valor;
  perform passar_vaga(i.tipo_ingresso_id);
  return valor;
end $$;

-- Até quando dá para desistir; nulo quando já não dá.
create or replace function desistir_ate(alvo uuid) returns date
language sql stable security definer set search_path = public, pg_temp as $$
  select case
    when exists (select 1 from checkin c where c.ingresso_id = i.id) or i.cancelado_em is not null then null
    when p.valor_centavos = 0 then e.fim
    else greatest(p.criado_em, case when e.situacao <> 'confirmado' then e.situacao_em end)::date + 7 end
  from ingresso i join pedido p on p.id = i.pedido_id join evento e on e.id = i.evento_id
  where i.id = alvo and i.pessoa_id = app_pessoa_id()
$$;

create or replace function desistir_do_ingresso(alvo uuid) returns integer
language plpgsql security definer set search_path = public, pg_temp as $$
declare ate date := desistir_ate(alvo);
begin
  if not exists (select 1 from ingresso i where i.id = alvo and i.pessoa_id = app_pessoa_id()) then
    raise exception 'este ingresso não é seu' using errcode = '42501';
  end if;
  if ate is null then
    raise exception 'este ingresso já foi usado ou cancelado' using errcode = '23514';
  end if;
  if ate < (now() at time zone 'America/Fortaleza')::date then
    raise exception 'o prazo para desistir acabou em %', to_char(ate, 'DD/MM/YYYY') using errcode = '23514';
  end if;
  return cancelar_ingresso(alvo);
end $$;

-- Quem exclui a conta com uma vaga guardada na espera devolve a vaga para a fila.
create or replace function soltar_vaga_da_espera() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare presa record;
begin
  for presa in delete from lista_espera l where l.pessoa_id = old.id returning l.tipo_ingresso_id loop
    if presa.tipo_ingresso_id is not null then perform passar_vaga(presa.tipo_ingresso_id); end if;
  end loop;
  return old;
end $$;
create trigger pessoa_solta_vaga before delete on pessoa for each row execute function soltar_vaga_da_espera();

create table denuncia (
  id            uuid primary key default uuid_v7(),
  evento_id     uuid not null references evento (id) on delete cascade,
  pessoa_id     uuid references pessoa (id) on delete set null,
  motivo        text not null check (motivo in ('nao_existe', 'acessibilidade_falsa', 'ofensivo', 'preco_errado', 'outro')),
  detalhe       text check (length(detalhe) <= 500),
  criada_em     timestamptz not null default now(),
  resolvida_em  timestamptz
);
create index denuncia_aberta on denuncia (criada_em) where resolvida_em is null;
alter table denuncia enable row level security;
-- Sem política de leitura: nem a equipe do evento descobre que foi denunciada, nem por quem.
create policy denuncia_criar on denuncia for insert to app_api with check (pessoa_id = app_pessoa_id() and evento_visivel(evento_id));
revoke all on denuncia from public;
grant insert (evento_id, pessoa_id, motivo, detalhe) on denuncia to app_api;

-- Só a própria pessoa vê o que denunciou, na exportação dos dados dela (LGPD).
create or replace function minhas_denuncias() returns table (evento text, motivo text, detalhe text, criada_em timestamptz)
language sql stable security definer set search_path = public, pg_temp as $$
  select e.nome, d.motivo, d.detalhe, d.criada_em from denuncia d join evento e on e.id = d.evento_id where d.pessoa_id = app_pessoa_id()
$$;

create table aviso_lido (
  pessoa_id  uuid not null references pessoa (id) on delete cascade,
  aviso_id   uuid not null references aviso (id) on delete cascade,
  lido_em    timestamptz not null default now(),
  primary key (pessoa_id, aviso_id)
);
alter table aviso_lido enable row level security;
create policy aviso_lido_proprio on aviso_lido for all to app_api
  using (pessoa_id = app_pessoa_id())
  with check (pessoa_id = app_pessoa_id() and exists (select 1 from aviso a where a.id = aviso_id));
revoke all on aviso_lido from public;
grant select, insert on aviso_lido to app_api;

-- Entrou no evento: é o que libera opinião e certificado.
create or replace function fui_ao_evento(evento uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from checkin c join credencial cr on cr.id = c.credencial_id
                 where c.evento_id = evento and cr.pessoa_id = app_pessoa_id() and c.resultado = 'liberado')
$$;

create table opiniao (
  pessoa_id  uuid not null references pessoa (id) on delete cascade,
  evento_id  uuid not null references evento (id) on delete cascade,
  nota       smallint not null check (nota between 1 and 5),
  texto      text check (length(texto) <= 500),
  criada_em  timestamptz not null default now(),
  primary key (pessoa_id, evento_id)
);
alter table opiniao enable row level security;
create policy opiniao_ler_propria on opiniao for select to app_api using (pessoa_id = app_pessoa_id());
create policy opiniao_criar on opiniao for insert to app_api with check (pessoa_id = app_pessoa_id() and fui_ao_evento(evento_id));
create policy opiniao_trocar on opiniao for update to app_api using (pessoa_id = app_pessoa_id()) with check (pessoa_id = app_pessoa_id());
revoke all on opiniao from public;
grant select, insert, update (nota, texto) on opiniao to app_api;

-- A equipe lê as respostas sem saber de quem são, e só a partir de cinco.
create or replace function opinioes_do_evento(evento uuid) returns table (nota smallint, texto text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not e_da_equipe(evento) then
    raise exception 'só a equipe do evento vê as opiniões' using errcode = '42501';
  end if;
  if (select count(*) from opiniao o where o.evento_id = evento) < 5 then return; end if;
  return query select o.nota, o.texto from opiniao o where o.evento_id = evento order by md5(o.pessoa_id::text);
end $$;

-- Certificado: o código é o do ingresso, impossível de adivinhar, e quem recebe o papel confere na página.
create or replace function certificado(codigo uuid)
returns table (nome text, evento text, inicio text, fim text, horas integer, organizacao text)
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(p.nome_cracha, 'Participante'), e.nome, to_char(e.inicio, 'YYYY-MM-DD'), to_char(e.fim, 'YYYY-MM-DD'), e.horas_certificado::int, o.nome
  from ingresso i join pessoa p on p.id = i.pessoa_id join evento e on e.id = i.evento_id join organizacao o on o.id = e.organizacao_id
  where i.id = codigo and i.cancelado_em is null and e.horas_certificado is not null and e.situacao <> 'cancelado'
    and e.fim < (now() at time zone e.fuso)::date
    and exists (select 1 from checkin c join credencial cr on cr.id = c.credencial_id where cr.ingresso_id = i.id and c.resultado = 'liberado')
$$;

revoke all on function minhas_denuncias(), vencer_esperas(), passar_vaga(uuid), vencer_chamadas(uuid), cancelar_ingresso(uuid), minha_espera(uuid), entrar_na_espera(uuid),
  sair_da_espera(uuid), usar_chamada(uuid), chamadas_a_avisar(), desistir_ate(uuid), desistir_do_ingresso(uuid), fui_ao_evento(uuid),
  opinioes_do_evento(uuid), certificado(uuid) from public;
grant execute on function minhas_denuncias(), vencer_esperas(), minha_espera(uuid), entrar_na_espera(uuid), sair_da_espera(uuid), usar_chamada(uuid), chamadas_a_avisar(),
  desistir_ate(uuid), desistir_do_ingresso(uuid), fui_ao_evento(uuid), opinioes_do_evento(uuid), certificado(uuid) to app_api;
