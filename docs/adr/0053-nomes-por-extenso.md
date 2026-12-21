# 0053. Nomes por extenso no app e no kit

- Status: Aceita
- Data: 2026-12-20
- Complementa: [ADR 0041](0041-responsabilidade-por-arquivo-e-fronteiras-no-app.md) (um papel por arquivo)

## Contexto

O app tinha centenas de variáveis de uma letra (`e`, `r`, `c`, `p`, `v`). Para entender `r.estado.online` era preciso subir até a declaração e descobrir que `r` era o servidor falso do teste. A mesma letra mudava de sentido de arquivo para arquivo: `e` era evento numa linha e erro na outra. Quem chega ao código lê devagar e erra mais.

## Decisão

- Todo nome de variável, parâmetro e função diz o que guarda, em português: `falha` no `catch`, `candidata` no `find`, `servidor` no teste, `primeiro` e `segundo` no `sort`, `estadoDoApp` no `AppState`.
- O lint recusa nome com uma letra só (`id-length`, mínimo 2) em `apps/mobile/src` e `packages/ui/src`. O `_` continua valendo para o parâmetro que se ignora. Chaves de objeto ficam de fora, porque algumas vêm de formatos externos (o conteúdo do QR usa `i`, `c`, `e`, `x` para caber no código).
- A matemática de cor (`packages/ui/src/cor`) fica de fora: ali `L`, `a` e `b` são a notação das fórmulas do OKLCH, e trocar por nomes longos deixaria as contas mais difíceis de conferir com a referência.
- A busca sem acento, que estava copiada em quatro features, virou `semAcento` em `shared/texto.ts`.

## Consequências

**Ganhamos**
- Dá para ler uma linha sem procurar a declaração.
- O lint impede que as letras soltas voltem.

**Pagamos**
- Linhas um pouco mais longas.
- A API (`apps/api`) ainda tem nomes de uma letra; entra na regra numa mudança própria, módulo por módulo.
