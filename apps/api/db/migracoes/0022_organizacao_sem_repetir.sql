-- As sementes rodam a cada publicação com "on conflict do nothing". O gatilho roda
-- antes de o banco ver o conflito, então cada publicação deixava uma organização sem evento.
-- Se o evento já existe, vale a organização dele.
create or replace function evento_garantir_organizacao() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if new.organizacao_id is null then
    select organizacao_id into new.organizacao_id from evento where slug = new.slug;
  end if;
  if new.organizacao_id is null then
    insert into organizacao (nome) values (new.nome) returning id into new.organizacao_id;
  end if;
  return new;
end $$;
