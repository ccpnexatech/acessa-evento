-- Capa do evento (ADR 0045): foto opcional que a vitrine mostra no cartão e na
-- página do evento. A descrição é obrigatória junto com o endereço: quem não
-- enxerga a foto ouve o que ela mostra. Só https; o app nunca escreve texto
-- por cima da foto.
alter table evento
  add column capa_url text
    check (capa_url ~ '^https://' and char_length(capa_url) <= 300),
  add column capa_descricao text
    check (char_length(capa_descricao) between 5 and 200),
  add constraint evento_capa_com_descricao
    check ((capa_url is null) = (capa_descricao is null));

grant insert (capa_url, capa_descricao), update (capa_url, capa_descricao) on evento to app_api;
