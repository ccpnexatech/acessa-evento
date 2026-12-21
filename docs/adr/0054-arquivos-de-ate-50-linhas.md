# 0054. Arquivos de até 50 linhas de código no app e no kit

- Status: Aceita
- Data: 2026-12-21
- Complementa: [ADR 0041](0041-responsabilidade-por-arquivo-e-fronteiras-no-app.md) (um papel por arquivo) e [ADR 0053](0053-nomes-por-extenso.md)

## Contexto

O ADR 0041 pediu um papel por arquivo, mas não dizia quando um arquivo já tinha papéis demais. Provedores com contexto, estado, efeitos e regras juntos passavam de 100 linhas; o gerador de cores tinha quase 200; os termos e a privacidade dividiam um arquivo de 160. Quem abria um desses precisava ler tudo para achar a parte que importava, e a revisão não tinha um número para apontar.

## Decisão

- Todo arquivo de `apps/mobile/src` e `packages/ui/src` tem até **50 linhas de código**. O lint cobra com `max-lines` (`eslint.config.mjs`).
- Linha em branco e comentário não contam: ninguém deve apagar a explicação de uma regra para caber.
- Testes, `fixtures.ts` e `src/testes/` ficam de fora. Um teste longo descreve muitos casos de um mesmo papel, e cortá-lo esconderia casos.
- Quando um arquivo passa do limite, ele se divide pelo papel, não por tamanho:
  - provedor: o arquivo `Provedor<Nome>.tsx` fica só com o contexto e o `use<Nome>`; o estado e os efeitos vão para `useEstado<Nome>.ts`;
  - regra pura: um arquivo por assunto (`favoritas.ts`, `sessao.ts`, `validacao.ts`), sem React;
  - offline: a classe genérica da fila do portão (`shared/portao/FilaDoPortao.ts`) e cada fila só com o que é dela;
  - peça visual: as partes da tela viram peças com nome (`BarraDoTopo`, `RodapeDaTela`, `AcessoDaSessao`);
  - texto longo (termos, privacidade): um arquivo por documento, com `secao(titulo, ...paragrafos)`.
- O arquivo que só reexporta (`index.ts` do kit) também entra na conta; os tipos vão na mesma linha do valor (`export { Botao, type PropsBotao }`).

## Consequências

**Ganhamos**
- Cada arquivo cabe numa tela e tem um nome que diz o que faz.
- A revisão tem um número objetivo, e o lint barra a volta dos arquivos grandes.

**Pagamos**
- Mais arquivos por pasta, e alguns caminhos de import mudaram (os antigos que muita gente usa, como `shared/api/cliente`, continuam reexportando).
- A API (`apps/api`) ainda não segue o limite; entra numa mudança própria, módulo por módulo.
