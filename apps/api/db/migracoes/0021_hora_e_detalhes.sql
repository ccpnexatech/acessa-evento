-- Quadro aprovado (ADR 0058): o ingresso diz a hora, a página diz o endereço, o
-- portão e como é cada recurso de acessibilidade. Só acrescenta; tudo opcional.
alter table evento
  add column abre time,
  add column fecha time,
  add column endereco text check (length(endereco) between 3 and 160),
  add column portao text check (length(portao) between 2 and 80),
  -- "Em todas as sessões", "Peça na inscrição": a frase curta embaixo do recurso.
  add column detalhe_libras text check (length(detalhe_libras) between 2 and 80),
  add column detalhe_legenda text check (length(detalhe_legenda) between 2 and 80),
  add column detalhe_audiodescricao text check (length(detalhe_audiodescricao) between 2 and 80),
  add column detalhe_degraus text check (length(detalhe_degraus) between 2 and 80);

grant insert (abre, fecha, endereco, portao, detalhe_libras, detalhe_legenda, detalhe_audiodescricao, detalhe_degraus),
  update (abre, fecha, endereco, portao, detalhe_libras, detalhe_legenda, detalhe_audiodescricao, detalhe_degraus) on evento to app_api;

-- Sem hora escrita, vale a programação: a primeira atividade abre e a última fecha.
create or replace function hora_do_evento(alvo uuid, ponta text) returns text
language sql stable set search_path = public, pg_temp as $$
  select coalesce(
    (select to_char(case ponta when 'abre' then e.abre else e.fecha end, 'HH24:MI') from evento e where e.id = alvo),
    (select to_char(case ponta when 'abre' then min((a.inicio at time zone e.fuso)::time) else max((a.fim at time zone e.fuso)::time) end, 'HH24:MI')
     from atividade a join evento e on e.id = a.evento_id where a.evento_id = alvo and a.publicada))
$$;
revoke all on function hora_do_evento(uuid, text) from public;
grant execute on function hora_do_evento(uuid, text) to app_api;

-- A coluna nova tem o nome do parâmetro desta função: aqui, `endereco` é sempre o parâmetro.
create or replace function conferir_evento(endereco text) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  update evento set conferido_em = now(), publicado = true, inscricoes_abertas = true
  where slug = conferir_evento.endereco and conferencia_pedida_em is not null and conferido_em is null and situacao <> 'cancelado';
  return found;
end $$;
