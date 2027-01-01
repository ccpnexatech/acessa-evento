# 7. Como nasce uma ideia aqui

Este é o método que levou as telas do Picote até a aprovação.

```mermaid
flowchart LR
  A["Momento<br/>quem, onde, o que precisa"] --> B["Referências<br/>boa ou ruim, e por quê"]
  B --> C["Uma tela<br/>de teste"]
  C --> D{"Aprovada?"}
  D -- "não" --> C
  D -- "sim" --> E["Quadro<br/>junto das outras"]
  E --> F["Frase de teste"] --> G["Código"] --> H["Comparar<br/>lado a lado"]
```

## Os passos

1. **Escreva o momento.** "Fátima está em pé, no sol, com 300 pessoas na fila." A tela nasce daí, e não de uma lista de botões.
2. **Junte referências e julgue uma por uma.** Boa ou ruim, com o motivo. Separe a **ideia** do **visual**: dá para gostar de uma e recusar o outro.
3. **Desenhe uma tela só.** Mostre, ouça e ajuste. Dez telas de uma vez escondem o erro.
4. **Junte no quadro.** Uma tela boa sozinha pode brigar com as vizinhas.
5. **Escreva a frase de teste** em [`features/`](../../features) antes do código.
6. **Programe com as peças que já existem.**
7. **Compare lado a lado** o desenho e o app, na mesma tela e no mesmo estado.

## O que aprendemos julgando referências

| Recusado | Motivo | O que ficou |
| --- | --- | --- |
| segurar um botão para excluir, com efeito | é fácil errar e difícil entender | uma confirmação clara |
| barra com brilho e ícones muito juntos | chama mais atenção que o conteúdo | pílula simples, com espaço |
| abertura em 3D com muitas fotos | não servia para quase nenhum app real | sol, nome e dois botões |
| painel com muitos gráficos | número sem significado | a plateia desenhada |

## Folha para elaborar uma ideia

Copie e preencha. Se travar numa linha, é ela que precisa de conversa.

```markdown
## Nome da ideia

**Momento:** quem é a pessoa, onde está, o que precisa no próximo minuto
**Hoje:** como ela resolve sem isso
**Ideia em uma frase:**
**O que a tela mostra primeiro:**
**A ação principal:**
**Sem internet:** o que acontece
**Com leitor de tela e letra no máximo:** o que muda
**Dado pessoal novo:** qual, para quê, por quanto tempo (ou "nenhum")
**O que fica de fora:**
**Dado / Quando / Então:**
**Como saber se funcionou:**
```

## Exemplo preenchido

**Aviso com o app fechado** (ainda não existe)

- **Momento:** Bruno está na praça de alimentação. A atividade dele mudou de sala.
- **Hoje:** ele só descobre se abrir o app.
- **Ideia em uma frase:** o celular avisa quando muda algo que está na agenda da pessoa.
- **O que mostra primeiro:** a sala nova, e não "houve uma alteração".
- **Ação principal:** ver como chegar.
- **Sem internet:** o aviso chega quando a rede voltar. A tela Hoje mostra a mudança.
- **Com leitor de tela:** a frase inteira é lida. Nunca é só som.
- **Dado pessoal novo:** o endereço de aviso do aparelho, apagado ao sair da conta.
- **Fora:** propaganda de outros eventos.
- **Teste:** dado que salvei uma atividade, quando ela muda de sala, então recebo um aviso com a sala nova.
- **Medida:** quantas pessoas chegaram à sala certa depois da mudança.

## Banco de ideias

| Ideia | Para quem | Falta decidir |
| --- | --- | --- |
| Aviso com o app fechado | quem vai | serviço de envio e horário de silêncio |
| Cobrança de verdade | quem organiza | empresa de pagamento, contrato e devolução |
| Ingresso para outra pessoa | famílias e acompanhantes | quem conta do que precisa |
| Respostas em vídeo de Libras | pessoas surdas | intérpretes e revisão da comunidade |
| Mapa do caminho sem degraus | quem usa cadeira de rodas | quem confere no local |
| Chamar a equipe | quem está no evento | quem responde, e em quanto tempo |

## Exercício

Escolha uma ideia do banco e preencha a folha. Depois passe pelas quatro perguntas da [aula 3](03-escopo.md).

[Anterior](06-casos.md) · [Próxima: por dentro](08-por-dentro.md)
