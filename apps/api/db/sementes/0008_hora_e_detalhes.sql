-- Hora, endereço e detalhes de acessibilidade dos eventos fictícios da vitrine (ADR 0058). Idempotente.
update evento e set abre = v.abre::time, fecha = v.fecha::time, endereco = v.endereco, portao = v.portao,
  detalhe_libras = v.libras, detalhe_legenda = v.legenda, detalhe_audiodescricao = v.audio, detalhe_degraus = v.degraus
from (values
  ('feira-inclusao-2027', '08:00', '18:00', 'Avenida Washington Soares, Fortaleza', 'Portão B, sem degraus', 'Nas palestras e no balcão', 'No auditório', 'Fones no balcão', 'Portão B'),
  ('festival-cinema-acessivel', '15:00', '21:00', 'Rua Major Facundo, Centro', 'Porta lateral, à esquerda', null, 'Em todas as sessões', 'Fones na bilheteria', 'Porta lateral, à esquerda'),
  ('curso-libras-basico', '19:00', '21:00', 'Avenida Presidente Castelo Branco, Centro', 'Porta principal', 'Em todas as aulas', null, null, 'Porta principal'),
  ('dev-nordeste-2027', '13:00', '21:00', 'Campus do Pici, Fortaleza', 'Bloco 910', 'No palco principal', 'Em todas as palestras', null, 'Entrada pelo Bloco 910'),
  ('sarau-cordel-2027', '17:00', '20:00', 'Juazeiro do Norte', 'Rampa na lateral', null, null, 'Feita pelos artistas', 'Rampa na lateral'),
  ('corrida-todos-2027', '06:00', '09:00', 'Avenida Beira Mar', 'Tenda azul', null, null, null, 'Percurso plano, no asfalto'),
  ('forro-acessivel-2027', '19:00', '23:00', 'Rua Dragão do Mar, Praia de Iracema', 'Entrada pela rampa', 'No palco', null, 'Fones na entrada', 'Entrada pela rampa')
) as v (slug, abre, fecha, endereco, portao, libras, legenda, audio, degraus)
where e.slug = v.slug and e.abre is null;
