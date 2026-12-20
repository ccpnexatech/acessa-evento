-- Registros de acesso à aplicação (Marco Civil da Internet, Lei 12.965/2014,
-- arts. 13 a 15): data, hora e IP de cada entrada e do primeiro uso do dia,
-- guardados em sigilo por 6 meses (ADR 0040). Ninguém lê pela API: só quem
-- administra o banco, para atender ordem judicial.
--
-- pessoa_id não tem chave estrangeira de propósito: a exclusão da conta não
-- pode apagar o registro antes do prazo legal (LGPD, art. 16, I).
create table registro_acesso (
  id         uuid primary key default uuid_v7(),
  pessoa_id  uuid not null,
  ip         inet not null,
  evento     text not null check (evento in ('entrada', 'uso')),
  em         timestamptz not null default now()
);
create index registro_acesso_em on registro_acesso (em);

alter table registro_acesso enable row level security;
revoke all on registro_acesso from public;

-- A API só grava, por função: nem select nem insert direto na tabela.
create or replace function registrar_acesso(pessoa uuid, endereco inet, tipo text) returns void
language sql security definer set search_path = public, pg_temp as $$
  insert into registro_acesso (pessoa_id, ip, evento) values (pessoa, endereco, tipo)
$$;
revoke all on function registrar_acesso(uuid, inet, text) from public;
grant execute on function registrar_acesso(uuid, inet, text) to app_api;

create or replace function expurgar_registros_acesso() returns integer
language sql security definer set search_path = public, pg_temp as $$
  with apagados as (delete from registro_acesso where em < now() - interval '6 months' returning 1)
  select count(*)::integer from apagados
$$;
revoke all on function expurgar_registros_acesso() from public;
grant execute on function expurgar_registros_acesso() to app_api;
