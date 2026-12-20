# 0045. Capa do evento e lista ao lado do evento no dobrável aberto

- Status: Aceita
- Data: 2026-12-20

## Contexto

O [ADR 0044](0044-layout-adaptativo-por-largura-para-dobraveis.md) fez o app ocupar a tela do dobrável aberto, mas cada tela ainda era uma coluna de 560 pt no meio. O estudo de impacto visual de 20/12 apontou dois problemas que sobravam:

- **O cartão de evento parecia formulário.** Até 8 selos e 4 linhas de texto, nenhuma foto, e a data numa folhinha pequena. Nada puxava o olho.
- **No aberto, ver outro evento custava ir e voltar.** A tela de 626 pt cabe a lista e o evento ao mesmo tempo.

## Decisão

- **Capa opcional no evento.** A tabela `evento` ganha `capa_url` (só https, até 300 letras) e `capa_descricao` (5 a 200 letras). O banco exige as duas juntas ou nenhuma: foto sem descrição deixaria quem não enxerga sem saber o que ela mostra. A organização define as duas pelo `PATCH /organizador/eventos/:slug`, e a vitrine devolve as duas.
- **Cartão novo.** Ele leva a capa no topo quando há foto (4:3 no destaque, 16:9 nos outros) e a folhinha maior, com o dia em 28 pt. Mostra só o nome, quando e onde. Categoria e situação continuam como selos. A acessibilidade vira uma fileira de ícones, e os nomes continuam no rótulo do cartão e na página do evento. Os termos-chave saem do cartão e ficam na página. Sem foto, o destaque e a página do evento usam a gravura de bandeirolas na cor clara da chave.
- **Peça `Duas` no kit.** Na faixa compacta mostra só a lista. Nas outras, mostra lista e detalhe em colunas iguais, com a divisória sobre a dobra.
- **Explorar usa `Duas`.** No aberto, tocar num evento abre a página dele na coluna da direita, com "Fechar o evento" no topo, e o cartão fica marcado (`selected`). Sem evento escolhido, a coluna diz "Escolha um evento". Se a pessoa fecha o aparelho com um evento aberto, o app leva o evento para a página inteira.
- **Gravura que cabe na coluna.** `Xilo` aceita `largura="cheia"` (com `maxima` opcional), para não estourar a coluna de metade da tela.

## Consequências

**Ganhamos**
- O Explorar fica com cara de vitrine, e o cartão diz em um olhar quando, onde e o que o evento oferece.
- No dobrável aberto, a pessoa compara eventos sem perder a lista.

**Pagamos**
- Nenhum evento das sementes tem foto ainda, então a vitrine de demonstração mostra a gravura. Hospedar as fotos fica com a organização, que manda um endereço https.
- O app ainda não tem tela para a organização escolher a foto: por enquanto é pela API.
- Agenda e Credenciais continuam em uma coluna. Elas passam a usar `Duas` quando o teste com o dobrável mostrar que vale.
