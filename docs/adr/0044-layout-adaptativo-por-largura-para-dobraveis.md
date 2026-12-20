# 0044. Layout adaptativo pela largura da janela, para dobráveis

- Status: Aceita
- Data: 2026-12-20

## Contexto

O iPhone Duo (lançado em 23/10/2026, iOS 27.1) tem tela externa de 5,4" (cerca de 466 pt de largura) e interna de 7,6" (cerca de 626 pt em pé e 890 pt deitado). Os dobráveis Android, como o Galaxy Z Fold, têm números parecidos.

O app travava em retrato (`orientation: portrait`) e esticava tudo na largura da janela. Os pontos de quebra `bpMedium` (600) e `bpExpanded` (840) existiam nos tokens, mas nenhuma tela os usava. Com isso:

- no Duo aberto, o iOS mostra o app em modo de compatibilidade: centralizado no tamanho de iPhone, com faixas vazias dos lados. A App Store marca com selo só os apps adaptados;
- com a trava de retrato, a tela interna escala o app em vez de girar. No Android 16, apps com alvo na API 36 já têm a trava ignorada em telas a partir de 600 dp, então ela não protegia nada;
- no Duo, a barra da câmera fica deitada, à esquerda ou à direita, e a `Tela` só lia as margens do topo e da base;
- num app que roda em janela larga, linhas de texto de 600 pt ou mais ficam cansativas de ler.

O estudo de impacto visual de 20/12 propôs resolver isso em 3 fases. Esta é a fase 1.

## Decisão

- **O layout decide pela largura da janela, nunca pelo modelo do aparelho.** O kit exporta `faixaDaLargura(largura)` e `useFaixa()`, que devolvem `compacta` (< 600 pt), `media` (600 a 839) ou `expandida` (≥ 840), lendo os pontos de quebra dos tokens.
- **Sem trava de orientação** em `app.json` (`orientation: default`). O app gira em qualquer aparelho.
- **`Tela` lê as margens dos 4 lados** e põe o conteúdo e o rodapé numa coluna centralizada de até 560 pt (`LARGURA_LEITURA`). Formulários usam `largura="formulario"` (480 pt). `largura="cheia"` fica para o que precisa da largura toda.
- **Escala de tipo mais aberta.** `display` vai a 40/46 pt e passa a ser o título da tela raiz (aba). `tituloGrande` vai a 28/34 pt e é o título das telas com Voltar.
- **Página do evento com capa.** Um campo na cor clara da chave do evento com a gravura de bandeirolas na cor da marca. É decorativa e o leitor de tela pula.

## Consequências

**Ganhamos**
- O app ocupa a tela do Duo e dos dobráveis Android abertos sem faixas vazias e sem linhas longas, e pode pedir o selo de app adaptado.
- Abrir e fechar o aparelho só muda a largura: a `Tela` se recalcula sem perder o que estava aberto.
- As fases seguintes (lista e detalhe lado a lado, trilho lateral) já têm onde se apoiar.

**Pagamos**
- O leitor de QR gira junto com o aparelho. A câmera continua lendo, mas a fase 3 pode travar só essa tela, se o teste no portão pedir.
- Títulos de aba longos quebram em mais linhas no celular pequeno, porque o `display` é maior.
- A coluna de 560 pt ainda não aproveita a tela aberta com duas colunas. Isso é a fase 2.
