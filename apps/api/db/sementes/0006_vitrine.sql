-- Vitrine com eventos de categorias diferentes, para a lista e a busca terem o
-- que mostrar. Tudo fictício. Datas relativas ao dia da semente. Idempotente.

update evento set tipo = 'congresso', termos = '{saúde,medicina,pesquisa}' where slug = 'cocal-2026';
update evento set tipo = 'encontro', termos = '{teste,demonstração,acessibilidade}' where slug = 'simulacao-2026';

insert into evento (slug, nome, inicio, fim, local, fuso, publicado, tema, descricao, inscricoes_abertas, recursos_oferecidos, tipo, termos)
select v.slug, v.nome, hoje + v.de, hoje + v.ate, v.local, 'America/Fortaleza', true,
       '{"cor_primaria": "#0a5c69", "cor_destaque": "#f2b23a", "fonte": "Lexend", "arredondamento": "medio", "logo_url": null}'::jsonb,
       v.descricao, true, v.recursos::text[], v.tipo, v.termos::text[]
from (select (now() at time zone 'America/Fortaleza')::date as hoje) h, (values
  ('forro-acessivel-2027', 'Forró Acessível no Dragão', 12, 12, 'Centro Dragão do Mar, Fortaleza', 'show',
   'Noite de forró pé de serra com intérprete de Libras no palco e área reservada para cadeira de rodas.',
   '{libras,acesso_sem_degraus}', '{forró,música,noite}'),
  ('feira-inclusao-2027', 'Feira Nordeste de Inclusão', 20, 22, 'Centro de Eventos do Ceará, Fortaleza', 'feira',
   'Expositores de tecnologia assistiva, emprego e serviços para pessoas com deficiência.',
   '{libras,legenda,audiodescricao,acesso_sem_degraus}', '{tecnologia assistiva,emprego,inclusão}'),
  ('curso-libras-basico', 'Curso de Libras: primeiros sinais', 5, 9, 'Biblioteca Pública, Fortaleza', 'curso',
   'Cinco encontros para quem quer conversar em Libras no dia a dia. Turma pequena, com professora surda.',
   '{libras,acesso_sem_degraus}', '{libras,língua de sinais,iniciante}'),
  ('corrida-todos-2027', 'Corrida para Todos', 30, 30, 'Aterro da Praia de Iracema, Fortaleza', 'esporte',
   'Percursos de 3 e 5 km, com categoria para cadeira de rodas e guia para quem tem deficiência visual.',
   '{acesso_sem_degraus,audiodescricao}', '{corrida,saúde,praia}'),
  ('festival-cinema-acessivel', 'Festival de Cinema Acessível', 40, 44, 'Cineteatro São Luiz, Fortaleza', 'festival',
   'Curtas cearenses com legenda descritiva e audiodescrição em todas as sessões.',
   '{legenda,audiodescricao,acesso_sem_degraus}', '{cinema,curtas,cultura}'),
  ('sarau-cordel-2027', 'Sarau de Cordel e Xilogravura', 8, 8, 'Casa de Cultura, Juazeiro do Norte', 'cultura',
   'Leitura de cordel com audiodescrição e oficina de xilogravura para todas as idades.',
   '{audiodescricao,acesso_sem_degraus}', '{cordel,xilogravura,literatura}'),
  ('dev-nordeste-2027', 'Dev Nordeste', 50, 51, 'Universidade Federal do Ceará, Fortaleza', 'congresso',
   'Palestras sobre desenvolvimento de software, com trilha de acessibilidade digital.',
   '{libras,legenda,acesso_sem_degraus}', '{tecnologia,programação,acessibilidade digital}')
) as v (slug, nome, de, ate, local, tipo, descricao, recursos, termos)
on conflict (slug) do update set inicio = excluded.inicio, fim = excluded.fim, tipo = excluded.tipo, termos = excluded.termos;

insert into tipo_ingresso (evento_id, nome, descricao, preco_centavos, vagas, ocupadas, ordem, modalidade)
select e.id, t.nome, t.descricao, t.preco, 500, 0, t.ordem, t.modalidade
from evento e, (values
  ('Inteira', 'Entrada para todos os dias.', 4000, 1, 'inteira'),
  ('Meia-entrada', 'Para quem tem direito por lei. O documento é conferido na entrada.', 2000, 2, 'meia')
) as t (nome, descricao, preco, ordem, modalidade)
where e.slug in ('forro-acessivel-2027', 'feira-inclusao-2027', 'festival-cinema-acessivel', 'dev-nordeste-2027')
on conflict (evento_id, nome) do nothing;

insert into tipo_ingresso (evento_id, nome, descricao, preco_centavos, vagas, ocupadas, ordem)
select e.id, 'Gratuito', 'Inscrição sem custo, vagas limitadas.', 0, 200, 0, 1
from evento e where e.slug in ('curso-libras-basico', 'corrida-todos-2027', 'sarau-cordel-2027')
on conflict (evento_id, nome) do nothing;
