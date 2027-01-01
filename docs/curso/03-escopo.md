# 3. O escopo

Escopo é a promessa. O que fica de fora precisa estar escrito com a mesma clareza do que entra.

## O que o Picote faz hoje

| Para quem | Faz |
| --- | --- |
| **Qualquer pessoa** | ver eventos por dia e por assunto, buscar, abrir um evento e compartilhar, sem conta |
| **Quem vai** | entrar com código por e-mail, garantir o lugar, contar o que ajuda, ver o dia e a programação, abrir o ingresso sem internet, guardar, desistir, entrar na lista de espera, dar opinião |
| **Portaria** | ler o código, buscar pelo nome, funcionar sem internet, saber se a pessoa já entrou |
| **Quem organiza** | criar, abrir, adiar ou cancelar evento, ver quem vai e de que precisa, avisar o público, convidar equipe, acompanhar os números |

O comportamento completo está em [`features/`](../../features), em frases que qualquer pessoa lê.

## O que ainda não faz

Estas partes estão no desenho, mas **não aparecem no app**, para ninguém tocar em algo que não funciona ([ADR 0058](../adr/0058-telas-pelo-quadro-aprovado.md)):

- cobrar de verdade, guardar cartão, pagar quem organiza;
- mais de um ingresso por compra, cupom e lotes;
- aviso que chega com o app fechado;
- entrar com Apple ou Google;
- chamar a equipe pelo app;
- perguntas próprias na inscrição e aviso para só uma parte do público.

## O que não queremos fazer

- **Assistente com inteligência artificial.** As respostas são escritas e revisadas pela organização ([ADR 0008](../adr/0008-assistente-guiado-por-grafo-de-decisao-sem-ia.md)).
- **Anúncio e venda de dados.**
- **Foto de documento para meia-entrada.** O documento é conferido na porta.

## Como uma ideia entra

Responda às quatro perguntas, nesta ordem. Um "não" manda a ideia para a lista de espera:

1. Resolve um momento real de uma das pessoas da aula 2?
2. Funciona para quem usa leitor de tela, letra grande ou uma mão só?
3. O servidor consegue cumprir o que a tela promete?
4. Dá para testar?

## Como saber se deu certo

Estas medidas ainda não têm resultado com público. A tabela mostra como obter cada uma.

| Pergunta | Medida | Como obter |
| --- | --- | --- |
| A pessoa consegue se inscrever sozinha? | tarefas concluídas sem ajuda | teste com pelo menos 5 pessoas por perfil |
| A fila anda? | tempo entre uma pessoa e outra | cronômetro na entrada |
| O pedido de recurso foi atendido? | pedidos atendidos sobre pedidos feitos | conferência com a organização |
| Quem organiza consegue abrir um evento? | tempo até abrir as inscrições | teste com quem nunca usou |

## Exercício

Alguém pede: "coloca um chat entre os participantes". Passe o pedido pelas quatro perguntas.

<details>
<summary>Uma resposta possível</summary>

1. Talvez: falta dizer qual momento. 2. Chat ao vivo é difícil para quem lê devagar ou usa leitor de tela. 3. O servidor não faz, e conversa aberta pede moderação. 4. Dá para testar, mas não a parte mais arriscada, que é o assédio.

Decisão: fica fora. A pergunta por trás do pedido ("com quem eu vou?") talvez se resolva só com o botão de compartilhar o evento, que já existe.

</details>

[Anterior](02-pessoas.md) · [Próxima: a marca](04-marca.md)
