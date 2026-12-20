# Telas e fluxos

Capturas do app real, num emulador Android, com os dados do evento de simulação. Geradas por [`scripts/capturas.sh`](../scripts/capturas.sh); para atualizar, rode o script de novo.

> **Desatualizadas desde o kit de interface ([ADR 0039](adr/0039-kit-de-interface-em-pacote-proprio-com-cartela-gerada.md)).** As telas agora têm barra do topo com Voltar fixo, abas com ícone, Plus Jakarta Sans, avatares gerados e a cartela da chave do evento. Os textos e fluxos abaixo continuam valendo; falta só rodar o script num emulador para trocar as imagens.
>
> Também entraram depois das capturas: o motivo da meia-entrada no passo 1 da inscrição (feature 09), a seção **Seus dados** em Ajuda (baixar os dados, excluir a conta, termos e privacidade) e os links dos termos fora da caixa de aceite nas boas-vindas. O texto dos termos está em [`apps/mobile/src/features/termos/textos.ts`](../apps/mobile/src/features/termos/textos.ts), revisado contra LGPD, CDC, lei da meia-entrada e regras do Google Play; a versão web está em [termos e privacidade](termos-e-privacidade.md).

## Fluxos

| Inscrição | Agenda | Assistente |
| :---: | :---: | :---: |
| <img src="imagens/fluxo-inscricao.gif" width="240" alt="Animação da inscrição, de Eventos até a confirmação Você está no evento."> | <img src="imagens/fluxo-agenda.gif" width="240" alt="Animação da agenda: troca de dia, filtro de Libras e favorito."> | <img src="imagens/fluxo-assistente.gif" width="240" alt="Animação do assistente até a resposta e os canais da organização."> |

## Participante

| | | |
| :---: | :---: | :---: |
| <img src="imagens/01-entrar.png" width="240" alt="Tela Entrar: campo de e-mail, botão Receber código e o atalho Ver eventos sem entrar."> | <img src="imagens/02-eventos.png" width="240" alt="Lista de eventos com o filtro Com Libras e selos de Libras, Legenda, Audiodescrição e Acesso sem degraus em cada evento."> | <img src="imagens/03-evento.png" width="240" alt="Página do evento com datas, local, acessibilidade oferecida, programação resumida e o botão Inscrever-se."> |
| **Entrar** sem senha: código de 6 números por e-mail. Dá para ver os eventos antes de entrar. | **Eventos** com o filtro "Com Libras" e o que cada um oferece. | **Página do evento**: acessibilidade oferecida antes de comprar. |
| <img src="imagens/04-ingresso-tipo.png" width="240" alt="Escolha do ingresso, passo 1 de 3: Participante, Cortesia e Lote esgotado, este riscado e com a palavra Esgotado."> | <img src="imagens/05-acessibilidade.png" width="240" alt="Passo 2 de 3, Precisa de algum recurso: Intérprete de Libras marcado, Legenda ao vivo, Audiodescrição, Acesso sem degraus e Acompanhante, cada um com uma explicação."> | <img src="imagens/06-pagamento.png" width="240" alt="Passo 3 de 3, Pagamento: aviso Ambiente de teste, resumo com um recurso de acessibilidade pedido, Pix selecionado e o botão Gerar código Pix."> |
| **Ingresso**: o esgotado é riscado **e** escrito; cor nunca sozinha. | **Recurso de acessibilidade**: opcional, explicado, apagado 30 dias após o evento. | **Pagamento** simulado, sem cobrar duas vezes. |
| <img src="imagens/07-agenda.png" width="240" alt="Agenda: atalho Seu ingresso com Mostrar QR, abas de dia, busca, filtros e as seções Agora e A seguir."> | <img src="imagens/08-detalhe.png" width="240" alt="Detalhe da sessão: selos Libras e Legenda, quando, onde e a acessibilidade da sala."> | <img src="imagens/09-ingresso.png" width="240" alt="Ingresso com QR grande, nome no crachá, tipo, datas, local e Disponível sem internet."> |
| **Agenda** com "Agora" e "A seguir"; abre sem internet. | **Detalhe**: como chegar à sala sem degraus. | **Ingresso**: QR assinado que vale sem internet; brilho no máximo. |
| <img src="imagens/10-assistente.png" width="240" alt="Assistente: Pergunta 1 de 2, Sobre o que é a sua dúvida, com quatro opções e o link Não encontrei, falar com a organização."> | <img src="imagens/11-resposta.png" width="240" alt="Resposta sobre intérprete de Libras com a data da revisão e a pergunta Isso respondeu sua dúvida, com Sim e Não."> | <img src="imagens/12-alto-contraste.png" width="240" alt="Agenda no tema de alto contraste: fundo branco, textos e bordas pretas."> |
| **Assistente**: uma pergunta por tela. | **Resposta** revisada pela organização, com data. | **Alto contraste**, do sistema ou escolhido em Ajuda. |

## Equipe do credenciamento

| | | |
| :---: | :---: | :---: |
| <img src="imagens/13-credenciamento.png" width="240" alt="Credenciamento: evento, Tudo enviado, campo Portão, Buscar pelo nome, tamanho da lista e Ler QR."> | <img src="imagens/14-pode-entrar.png" width="240" alt="Resultado Pode entrar em verde, com nome, tipo e o aviso Precisa de intérprete de Libras e onde indicar."> | <img src="imagens/15-ja-entrou.png" width="240" alt="Resultado Já entrou hoje em amarelo, com o primeiro check-in às 08:26 no Portão 1 e os recursos pedidos."> |
| **Início**: portão, fila e lista baixada. | **Pode entrar**, sem internet, já dizendo o recurso pedido. | **Já entrou hoje**, com hora e portão do primeiro check-in. |

## Tema padrão e alto contraste

<img src="imagens/comparacao-contraste.png" width="600" alt="Comparação lado a lado da Agenda: à esquerda o tema padrão com fundos cinza-claros; à direita o alto contraste, com fundo branco, bordas e textos pretos.">
