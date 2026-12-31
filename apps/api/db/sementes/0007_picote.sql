-- Picote (ADR 0056): os eventos fictícios da vitrine ganham a arte do ingresso e
-- passam a ser de graça, como todo evento que abre agora. Idempotente.
update evento e set arte = v.arte
from (values
  ('forro-acessivel-2027', 'forro'), ('feira-inclusao-2027', 'feira'), ('curso-libras-basico', 'libras'),
  ('corrida-todos-2027', 'corrida'), ('festival-cinema-acessivel', 'cinema'), ('sarau-cordel-2027', 'cordel'),
  ('dev-nordeste-2027', 'pixel')
) as v (slug, arte)
where e.slug = v.slug and e.arte is distinct from v.arte;

-- Os ingressos pagos das primeiras sementes saem se ninguém os usou.
delete from tipo_ingresso t using evento e
where e.id = t.evento_id and t.nome in ('Inteira', 'Meia-entrada')
  and not exists (select 1 from pedido p where p.tipo_ingresso_id = t.id)
  and e.slug in ('forro-acessivel-2027', 'feira-inclusao-2027', 'festival-cinema-acessivel', 'dev-nordeste-2027');

insert into percurso (evento_id, nome, largada, chegada, caminho)
select e.id, v.nome, 'Aterro da Praia de Iracema', 'Aterro da Praia de Iracema', 'plano'
from evento e, (values ('3 km'), ('5 km')) as v (nome)
where e.slug = 'corrida-todos-2027' and not exists (select 1 from percurso p where p.evento_id = e.id and p.nome = v.nome);

update evento set nome = 'Simulação Picote', arte = 'aneis' where slug = 'simulacao-2026' and nome <> 'Simulação Picote';
