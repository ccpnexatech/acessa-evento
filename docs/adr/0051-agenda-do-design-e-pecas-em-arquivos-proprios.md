# 0051. Agenda no desenho do design, uma peça por arquivo e Tailwind nos testes

- Status: Aceita
- Data: 2026-12-20
- Complementa: [ADR 0041](0041-responsabilidade-por-arquivo-e-fronteiras-no-app.md) (responsabilidade por arquivo) e [ADR 0049](0049-tailwind-com-nativewind-e-rodape-flutuante.md) (Tailwind)

## Contexto

A Agenda ainda era a tela de antes do kit novo: cartões soltos, abas de dia quadradas e um `componentes.tsx` de 170 linhas com seis peças e um `StyleSheet`. Escrita com classes, a tela também deixou de ser conferida pelo auditor de acessibilidade, que lia só o `style` e não via tamanho de toque nem fundo das classes.

## Decisão

- **Agenda como o board "Início" do design.** "Seu ingresso" é um cartão escuro com "Mostrar QR" na cor de destaque. Os dias são pílulas. Cada bloco ("Agora", "A seguir", "Mais tarde") é um cartão branco com as sessões separadas por linha fina; a sessão tem o horário num bloco colorido, título, sala e a estrela. A agenda carrega com o desenho dela (`Esqueleto`).
- **Uma peça por arquivo na feature.** O `componentes.tsx` da agenda virou `AbasDias.tsx`, `AvisoConexao.tsx`, `BotaoFavorito.tsx`, `CartaoAtividade.tsx`, `SecaoDeSessoes.tsx`, `SelosDeRecurso.tsx`, `EsqueletoDaAgenda.tsx` e `PainelSemAtividade.tsx`, na pasta da feature, cada um com o nome do que exporta. O texto da faixa de conexão, que é regra, foi para `modelo.ts` (`textoDaConexao`). As outras features seguem o mesmo caminho quando forem redesenhadas.
- **Tailwind nos testes do app.** O Jest compila o Tailwind do app uma vez por rodada (`jest/tailwind.global.js`) e registra o CSS no NativeWind em cada arquivo de teste (`jest/tailwind.setup.js`). O auditor volta a ver tamanho, cor e fundo das classes.
- **Todo toque tem 48 pt de altura no mínimo.** O `Tocavel` já nasce com essa altura; quem chama pode pedir mais.
- **Sombra não entra nem sai por condição.** No NativeWind 4, uma classe de sombra que aparece num novo render entra em laço e trava a tela. Peças que mudam de estado mantêm a sombra nos dois estados e trocam só a cor.

## Consequências

**Ganhamos**
- A tela que mais se usa no evento tem a cara do design, e cada peça cabe numa leitura.
- As classes passam pelo mesmo auditor de acessibilidade que o resto do app.

**Pagamos**
- Os testes do app ficam um pouco mais lentos, pela compilação do Tailwind.
- A regra da sombra é lembrada aqui e no README do kit; ainda não há lint para ela.
