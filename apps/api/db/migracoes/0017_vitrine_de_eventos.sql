-- Vitrine de eventos (ADR 0042): tipo do evento, termos-chave e busca, mais o nome
-- da organização e a mesa organizadora na página pública do evento.

-- Tipo do evento (o app chama de categoria; "categoria" no banco já é o que a
-- pessoa é no evento, ADR 0026). Lista fechada: cada tipo tem rótulo e gravura
-- no app. Tipo novo = migração nova.
alter table evento
  add column tipo text not null default 'encontro'
    check (tipo in ('congresso', 'feira', 'festival', 'show', 'curso', 'esporte', 'cultura', 'encontro')),
  -- Palavras que ajudam a achar o evento ("tecnologia", "forró", "inclusão").
  add column termos text[] not null default '{}'
    check (cardinality(termos) <= 8);

create index evento_tipo on evento (tipo) where publicado;

-- Busca sem acento e sem caixa: "musica" acha "Música".
create or replace function sem_acento(texto text) returns text
language sql immutable parallel safe as $$
  select translate(lower(texto), 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn')
$$;

-- Nome da organização para a página pública: só de evento visível.
create or replace function organizacao_do_evento(evento uuid) returns text
language sql stable security definer set search_path = public, pg_temp as $$
  select o.nome from evento e join organizacao o on o.id = e.organizacao_id
  where e.id = evento and evento_visivel(evento)
$$;
revoke all on function organizacao_do_evento(uuid) from public;
grant execute on function organizacao_do_evento(uuid) to app_api;

grant insert (tipo, termos), update (tipo, termos) on evento to app_api;
