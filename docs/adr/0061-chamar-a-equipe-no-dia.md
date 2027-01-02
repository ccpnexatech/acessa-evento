# ADR 0061: chamar a equipe no dia do evento

Data: 2027-01-02. Situação: aceito.

## Contexto

O quadro aprovado tem, no alto da Ajuda, "Precisa de ajuda agora?", com "Chamar a equipe" e "Mandar mensagem". Do outro lado, a portaria tem a tela Chamados. O servidor não fazia nada disso, e a primeira versão tirou essas telas (regra do ADR 0058: o que o servidor não faz não aparece). Sem elas, a pessoa no evento só tinha um formulário.

## Decisão

1. **Um chamado aberto por pessoa em cada evento**, com ou sem lugar. Com lugar, alguém vai até ela; sem lugar, é só conversa. As mensagens ficam dentro dele.
2. **Só nos dias do evento e só com ingresso.** Fora disso a Ajuda mostra as respostas prontas. Quem confere é o banco (migração 0024), não a tela.
3. **Quem atende** é a administração, o credenciamento e a operação do evento. Uma pessoa por chamado; quem aceitou pode passar adiante.
4. **Busca de tempo em tempo**, a cada 5 segundos na conversa e a cada 7 na portaria, só com a tela aberta. Uma conexão permanente pediria outro serviço e outro custo para um uso de poucas horas.
5. **O mínimo de dado pessoal.** A equipe vê nome, lugar e o que a pessoa marcou que ajuda. O que ajuda é apagado quando o chamado termina; a conversa, 30 dias depois do evento. Quem chamou vê só o primeiro nome de quem vem.

## Diferenças do quadro

- O quadro mostra retratos desenhados e o que a pessoa da equipe veste. O app não sabe isso: usa a inicial do nome e não inventa o resto.
- Entre chamar e alguém aceitar existe uma espera de verdade. A página diz "A equipe já sabe" até lá.
- Não há aviso com o app fechado: isso depende das notificações do celular, que ainda não existem.

## Consequências

- A portaria precisa de internet para ver chamados. A leitura de ingressos continua funcionando sem ela.
- Se ninguém estiver com a tela da portaria aberta, ninguém vê o chamado. A organização precisa combinar quem fica com ela.
