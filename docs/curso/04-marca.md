# 4. A marca e os arquivos dela

<img src="../imagens/marca.png" width="640" alt="Símbolo do Picote, uma pessoa de braços abertos cujo corpo é um ingresso com furinhos, ao lado do nome picote com o pingo do i em laranja.">

## A ideia em uma frase

**Picote é o instante em que o ingresso se destaca e a pessoa entra.**

- **O nome** é curto, fácil de falar e já existe na cabeça de quem viu um ingresso de papel.
- **O símbolo** é uma pessoa de braços abertos. O corpo é um ingresso, com a mordida nas pontas e a linha de furinhos. Sem ler nada, ele diz "gente chegando".
- **O nome escrito** leva o sol no pingo do "i".
- **A frase:** "Evento bom é evento em que todo mundo chega."

## As cores

| Nome | Cor | Uso |
| --- | --- | --- |
| Papel | `#FDEEF0` | fundo claro da abertura |
| Vinho | `#4A0F2E` | fundo forte, ícone do app |
| Sol | `#F04E23` | um ponto só de atenção |
| Claro | `#FFFFFF` | o símbolo sobre o vinho |

**Regra principal:** as cores da marca ficam na abertura e nos ícones. Dentro do app, o fundo é neutro e **a cor vem do evento**. Assim, uma feira e um festival de cinema não ficam com a mesma cara.

## A letra

As telas usam **Geist**. Os ingressos usam uma letra por arte, para cada evento ter voz própria. Todas têm licença aberta.

## As artes dos ingressos

<img src="../imagens/artes.png" width="720" alt="As quatorze artes de ingresso: anéis, arcos, barras, bola, cinema, conversa, cordel, corrida, feira, forró, libras, livros, pixel e quadros.">

São 14 artes desenhadas para o projeto. Quem organiza escolhe uma, ou recebe a do tipo do evento. Nenhuma foi feita por gerador de imagem.

## Onde está cada arquivo

| O que é | Onde |
| --- | --- |
| Nome e símbolo | [`packages/ui/marca`](../../packages/ui/marca) |
| Cores da marca | [`packages/ui/src/marca.ts`](../../packages/ui/src/marca.ts) |
| Artes dos ingressos, em dois tamanhos | [`packages/ui/artes`](../../packages/ui/artes) |
| Cor e letra de cada arte | [`packages/ui/src/artes/artes.ts`](../../packages/ui/src/artes/artes.ts) |
| Desenhos da entrada e do guia | [`packages/ui/entrada`](../../packages/ui/entrada) |
| Ícones do app para o celular | [`apps/mobile/assets`](../../apps/mobile/assets) |
| Gravuras antigas, feitas por código (fora do app) | [`packages/xilos`](../../packages/xilos) |
| Imagens desta documentação | [`docs/imagens`](../imagens) |

## Como usar

| Faça | Evite |
| --- | --- |
| deixar em volta do símbolo um espaço do tamanho da cabeça dele | encostar texto no símbolo |
| usar uma cor só quando for pequeno | mudar a cor de partes do símbolo |
| falar com "você", em frases curtas | "usuário", "credencial inválida", "erro 403" |
| dizer o que fazer: "Procure a equipe no Portão B" | só dizer que deu errado |

O nome ainda precisa de **busca no INPI** antes de um registro. Este curso não garante que ele esteja livre.

## Exercício

Escreva o texto da tela para um ingresso que já foi usado hoje. Use no máximo 12 palavras e diga o que aconteceu.

<details>
<summary>Como o app escreve</summary>

"Já entrou hoje. Primeira entrada às 17:42, em Entrada principal." A frase não acusa ninguém. Ela dá à portaria a informação para decidir: a pessoa saiu e voltou, ou alguém usou uma cópia?

</details>

[Anterior](03-escopo.md) · [Próxima: as telas](05-telas.md)
