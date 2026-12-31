-- Picote (ADR 0056): o que faltava para quem organiza. Só acrescenta: conferência
-- do primeiro evento, adiar e cancelar, quem vai, números da semana e as peças
-- patrocinadores, percursos e retirada do kit.

alter table evento
  add column conferencia_pedida_em timestamptz,
  add column conferido_em timestamptz;
-- O que já está no ar foi publicado pela regra anterior e continua no ar.
update evento set conferido_em = now() where publicado;

create or replace function organizacao_conferida(org uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from evento e where e.organizacao_id = org and e.conferido_em is not null)
$$;

-- Quem publica pelo app (há pessoa no contexto) só passa se a organização já foi conferida.
create or replace function evento_exigir_conferencia() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if new.publicado and not old.publicado and not new.demonstracao and app_pessoa_id() is not null
     and new.conferido_em is null and not organizacao_conferida(new.organizacao_id) then
    raise exception 'a gente confere o primeiro evento antes de abrir: use "Abrir inscrições"' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger evento_exigir_conferencia before update of publicado on evento
  for each row execute function evento_exigir_conferencia();

-- O pagamento ainda é simulado (ADR 0007). Evento de verdade só vende quando houver cobrança de verdade:
-- sem isso, alguém entraria sem pagar achando que pagou.
create or replace function evento_so_de_graca(evento uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select not exists (select 1 from tipo_ingresso t where t.evento_id = evento and t.preco_centavos > 0)
$$;

-- Abrir inscrições: na hora, ou depois da conferência quando é o primeiro evento da organização.
create or replace function abrir_evento(alvo uuid) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare e evento;
begin
  if not tem_papel(alvo, array['admin']) then
    raise exception 'só a administração do evento abre as inscrições' using errcode = '42501';
  end if;
  select ev.* into e from evento ev where ev.id = alvo for update;
  if e.situacao = 'cancelado' then
    raise exception 'evento cancelado não abre de novo' using errcode = '23514';
  end if;
  if not exists (select 1 from tipo_ingresso t where t.evento_id = alvo and t.vagas > 0) then
    raise exception 'falta dizer quantas vagas tem' using errcode = '23514';
  end if;
  if not e.demonstracao and not evento_so_de_graca(alvo) then
    raise exception 'por enquanto o Picote abre só eventos de graça: tire o preço dos ingressos' using errcode = '23514';
  end if;
  if e.demonstracao or e.conferido_em is not null or organizacao_conferida(e.organizacao_id) then
    update evento set publicado = true, inscricoes_abertas = true where id = alvo;
    return 'aberto';
  end if;
  update evento set conferencia_pedida_em = coalesce(conferencia_pedida_em, now()) where id = alvo;
  return 'em_conferencia';
end $$;

-- Aprovar um primeiro evento. Fica fora do app: só o dono do banco executa.
create or replace function conferir_evento(endereco text) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  update evento set conferido_em = now(), publicado = true, inscricoes_abertas = true
  where slug = endereco and conferencia_pedida_em is not null and conferido_em is null and situacao <> 'cancelado';
  return found;
end $$;

-- Aviso que o próprio sistema escreve quando o evento muda.
create or replace function avisar_mudanca(evento uuid, titulo text, corpo text) returns void
language sql security definer set search_path = public, pg_temp as $$
  insert into aviso (evento_id, titulo, corpo, urgente, criado_por) values (evento, titulo, corpo, true, app_pessoa_id())
$$;

create or replace function adiar_evento(alvo uuid, novo_inicio date, novo_fim date, motivo text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare e evento;
begin
  if not tem_papel(alvo, array['admin']) then
    raise exception 'só a administração do evento muda o dia' using errcode = '42501';
  end if;
  select ev.* into e from evento ev where ev.id = alvo for update;
  if e.situacao = 'cancelado' then raise exception 'este evento foi cancelado' using errcode = '23514'; end if;
  if novo_fim < novo_inicio or novo_inicio <= current_date then
    raise exception 'escolha um dia que ainda vai chegar' using errcode = '23514';
  end if;
  update evento set situacao = 'adiado', situacao_motivo = motivo, situacao_em = now(), inicio_anterior = e.inicio,
                    inicio = novo_inicio, fim = novo_fim where id = alvo;
  update atividade set inicio = inicio + (novo_inicio - e.inicio) * interval '1 day', fim = fim + (novo_inicio - e.inicio) * interval '1 day'
    where evento_id = alvo;
  perform avisar_mudanca(alvo, 'Mudou de dia', format('%s agora é em %s. O seu ingresso já vale para o novo dia.', e.nome, to_char(novo_inicio, 'DD/MM')));
end $$;

create or replace function cancelar_evento(alvo uuid, motivo text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare e evento;
begin
  if not tem_papel(alvo, array['admin']) then
    raise exception 'só a administração do evento cancela' using errcode = '42501';
  end if;
  select ev.* into e from evento ev where ev.id = alvo for update;
  if e.situacao = 'cancelado' then raise exception 'este evento já foi cancelado' using errcode = '23514'; end if;
  update evento set situacao = 'cancelado', situacao_motivo = motivo, situacao_em = now(), inscricoes_abertas = false where id = alvo;
  update pedido set status = 'devolvido', atualizado_em = now() where evento_id = alvo and status = 'aprovado' and valor_centavos > 0;
  delete from lista_espera where evento_id = alvo;
  perform avisar_mudanca(alvo, 'Foi cancelado', format('%s não vai mais acontecer. Motivo: %s.', e.nome, motivo));
end $$;

-- Quem vai, para a equipe. Sem dado de acessibilidade nem motivo da meia: isso só a portaria vê.
create or replace function pessoas_do_evento(evento uuid, procura text default null)
returns table (id uuid, nome text, tipo text, valor_centavos integer, comprado_em timestamptz, entrou boolean, devolvido boolean)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not tem_papel(evento, array['admin', 'credenciamento', 'financeiro']) then
    raise exception 'só a administração, a portaria e o financeiro veem quem vai' using errcode = '42501';
  end if;
  return query
    select i.id, coalesce(p.nome_cracha, 'Sem nome'), t.nome, pe.valor_centavos, pe.criado_em,
           exists (select 1 from checkin c where c.ingresso_id = i.id), i.cancelado_em is not null
    from ingresso i join pessoa p on p.id = i.pessoa_id join tipo_ingresso t on t.id = i.tipo_ingresso_id join pedido pe on pe.id = i.pedido_id
    where i.evento_id = evento and (procura is null or sem_acento(coalesce(p.nome_cracha, '')) like '%' || sem_acento(procura) || '%')
    order by sem_acento(coalesce(p.nome_cracha, 'zz')), i.emitido_em limit 200;
end $$;

create or replace function devolver_ingresso(alvo uuid) returns integer
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not exists (select 1 from ingresso i where i.id = alvo and tem_papel(i.evento_id, array['admin', 'financeiro'])) then
    raise exception 'só a administração e o financeiro devolvem ingresso' using errcode = '42501';
  end if;
  if exists (select 1 from checkin c where c.ingresso_id = alvo) then
    raise exception 'esta pessoa já entrou no evento' using errcode = '23514';
  end if;
  return cancelar_ingresso(alvo);
end $$;

-- Endereços cifrados de quem tem ingresso, para a API avisar por e-mail. Com "alvo", só o daquele ingresso.
create or replace function emails_do_evento(evento uuid, alvo uuid default null) returns table (email_cifrado bytea)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not tem_papel(evento, array['admin']) then
    raise exception 'só a administração manda e-mail para quem vai' using errcode = '42501';
  end if;
  return query select distinct p.email_cifrado from ingresso i join pessoa p on p.id = i.pessoa_id
    where i.evento_id = evento and i.cancelado_em is null and (alvo is null or i.id = alvo);
end $$;

-- Ingressos novos por dia, nos últimos sete.
create or replace function movimento_do_evento(evento uuid) returns table (dia text, novos integer)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not e_da_equipe(evento) then raise exception 'só a equipe do evento vê os números' using errcode = '42501'; end if;
  return query
    select to_char(d, 'YYYY-MM-DD'), (select count(*)::int from ingresso i where i.evento_id = evento and i.cancelado_em is null
                                        and (i.emitido_em at time zone 'America/Fortaleza')::date = d::date)
    from generate_series((now() at time zone 'America/Fortaleza')::date - 6, (now() at time zone 'America/Fortaleza')::date, interval '1 day') d;
end $$;

-- Quantas pessoas pediram cada recurso. Grupo com menos de cinco volta sem número, para ninguém ser reconhecido.
create or replace function recursos_pedidos(evento uuid) returns table (recurso text, quantidade integer)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not e_da_equipe(evento) then raise exception 'só a equipe do evento vê os números' using errcode = '42501'; end if;
  return query select r, case when count(*) >= 5 then count(*)::int end
    from pedido_acessibilidade p, unnest(p.recursos) r where p.evento_id = evento group by r order by count(*) desc, r;
end $$;

create table patrocinador (
  id         uuid primary key default uuid_v7(),
  evento_id  uuid not null references evento (id) on delete cascade,
  nome       text not null check (length(nome) between 2 and 80),
  nivel      text not null default 'apoio' check (nivel in ('principal', 'apoio')),
  site       text check (site ~ '^https://' and length(site) <= 300)
);
create table percurso (
  id         uuid primary key default uuid_v7(),
  evento_id  uuid not null references evento (id) on delete cascade,
  nome       text not null check (length(nome) between 1 and 40),
  largada    text not null check (length(largada) between 2 and 120),
  chegada    text check (length(chegada) <= 120),
  caminho    text not null default 'plano' check (caminho in ('plano', 'com_subidas', 'terra'))
);
create table retirada_kit (
  id           uuid primary key default uuid_v7(),
  evento_id    uuid not null references evento (id) on delete cascade,
  lugar        text not null check (length(lugar) between 2 and 120),
  quando       text not null check (length(quando) between 2 and 120),
  sem_degraus  boolean not null default true
);
do $$
declare tabela text;
begin
  foreach tabela in array array['patrocinador', 'percurso', 'retirada_kit'] loop
    execute format('create index %1$s_evento on %1$I (evento_id)', tabela);
    execute format('alter table %I enable row level security', tabela);
    execute format('create policy %1$s_ler on %1$I for select to app_api using (evento_visivel(evento_id))', tabela);
    execute format('create policy %1$s_gerir on %1$I for all to app_api using (tem_papel(evento_id, array[''admin'', ''conteudo'']))
                    with check (tem_papel(evento_id, array[''admin'', ''conteudo'']))', tabela);
    execute format('revoke all on %I from public', tabela);
    execute format('grant select, insert, update, delete on %I to app_api', tabela);
  end loop;
end $$;

revoke all on function evento_so_de_graca(uuid), organizacao_conferida(uuid), abrir_evento(uuid), conferir_evento(text), avisar_mudanca(uuid, text, text),
  adiar_evento(uuid, date, date, text), cancelar_evento(uuid, text), pessoas_do_evento(uuid, text), devolver_ingresso(uuid),
  emails_do_evento(uuid, uuid), movimento_do_evento(uuid), recursos_pedidos(uuid) from public;
grant execute on function abrir_evento(uuid), adiar_evento(uuid, date, date, text), cancelar_evento(uuid, text), pessoas_do_evento(uuid, text),
  devolver_ingresso(uuid), emails_do_evento(uuid, uuid), movimento_do_evento(uuid), recursos_pedidos(uuid) to app_api;
