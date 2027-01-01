# 8. Por dentro

O Picote tem três partes: o **app**, o **servidor** e o **banco**.

```mermaid
flowchart LR
  P["App de quem vai"] <--> S["Servidor"]
  E["App da portaria"] <--> S
  O["App de quem organiza"] <--> S
  S <--> B[("Banco")]
  P -. "código lido sem internet" .-> E
```

É um aplicativo só. O que muda é o que cada conta pode fazer.

## Uma inscrição, passo a passo

1. A pessoa toca em **Garantir meu ingresso**. O app cria uma chave para esse pedido.
2. O servidor pede ao banco uma vaga. O banco é quem decide, numa operação só. Por isso duas pessoas não levam a última vaga.
3. O servidor emite o ingresso e o **assina**.
4. Se a internet cair no meio, o app repete o pedido com a **mesma chave**, e recebe o mesmo ingresso.

## Por que a portaria funciona sem internet

A assinatura do ingresso é como um lacre: o servidor fecha, e qualquer celular da equipe consegue conferir se é verdadeiro, mas não consegue fabricar um.

Antes do evento, o celular da portaria baixa a lista. Na hora, confere o lacre, a validade e se a pessoa já entrou. As entradas ficam guardadas e sobem quando a internet volta.

Nos testes, essa decisão leva **2 milésimos de segundo** com uma lista de 3.000 pessoas. O número é de computador. Em celular ainda falta medir.

## Quatro decisões que explicam o resto

| Decisão | Ganho | Preço |
| --- | --- | --- |
| [O banco separa os dados de cada evento](../adr/0002-postgresql-com-isolamento-por-evento-via-rls.md) | um erro no servidor não mostra dados de outro evento | mais regras no banco |
| [Ingresso assinado](../adr/0022-qr-assinado-e-credenciamento-offline.md) | portaria sem internet | dois portões sem rede só descobrem a repetição depois |
| [Poucas bibliotecas no servidor](../adr/0014-api-em-node-nativo.md) | menos coisa para quebrar e atualizar | mais código próprio |
| [Peças de tela num lugar só](../adr/0039-kit-de-interface-em-pacote-proprio-com-cartela-gerada.md) | tudo combina e é acessível | mudar uma peça muda várias telas |

## Onde está cada coisa

| Quero ver | Abra |
| --- | --- |
| o que o app promete | [`features/`](../../features) |
| as telas | [`apps/mobile/src/features`](../../apps/mobile/src/features) |
| as peças das telas | [`packages/ui`](../../packages/ui) |
| as regras do servidor | [`apps/api/src/modules`](../../apps/api/src/modules) |
| a história do banco | [`apps/api/db/migracoes`](../../apps/api/db/migracoes) |
| os porquês | [`docs/adr`](../adr/README.md) |

Para ir mais fundo, leia a [arquitetura](../arquitetura.md).

## Exercício

Dois portões estão sem internet e leem o mesmo ingresso às 19:02 e às 19:05. O que cada um mostra? E depois que a rede volta?

<details>
<summary>Resposta</summary>

Os dois mostram "Pode entrar", porque nenhum sabe do outro. Quando a rede volta, o servidor ordena pelo horário: 19:02 vale, e 19:05 aparece como repetida no relatório. É o preço de não parar a fila.

</details>

[Anterior](07-elaborar-ideias.md) · [Próxima: rodar e mudar](09-rodar-e-mudar.md)
