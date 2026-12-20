# 0047. Compartilhar o evento, puxar para atualizar e agenda ao lado no dobrável

- Status: Aceita
- Data: 2026-12-20
- Complementa: [ADR 0014](0014-api-em-node-nativo.md) (a API passa a servir uma página HTML), [ADR 0020](0020-acessibilidade-verificada-na-escrita-e-nos-testes.md) e [ADR 0045](0045-capa-do-evento-e-lista-ao-lado-no-dobravel.md) (lista e detalhe lado a lado)

## Contexto

Evento cresce de boca em boca, e no Brasil a boca é o WhatsApp. O app não tinha como mandar um evento para alguém: a pessoa tirava print. A API só falava JSON, então nem havia um link para mandar. Nas listas, o gesto que todo mundo tenta primeiro para ver o que há de novo (puxar a tela para baixo) não fazia nada. E a Agenda ainda era uma coluna só no dobrável aberto, embora o Explorar já mostrasse a lista ao lado do evento.

## Decisão

- **Página pública `GET /e/:slug`.** A API devolve uma página HTML curta do evento: foto da capa (só com descrição), nome, datas, local, organização, acessibilidade oferecida e o botão "Abrir no app Acessa Evento" (`acessaevento://evento/<slug>`). Traz as etiquetas Open Graph (título, resumo de uma linha, foto e texto alternativo) para a prévia no WhatsApp e nas redes. Não tem script: a CSP dessa resposta permite só imagem `https:` e o estilo da própria página. Todo texto do banco passa por escape. As cores são as da cartela padrão do kit, em claro e escuro. Evento inexistente ou fora do ar responde 404 em HTML. Cache público de 5 minutos.
- **Botão "Compartilhar o evento"** na página do evento, que abre o menu do próprio celular (`Share` do React Native, sem módulo nativo novo) com nome, quando, onde e o link. Mora em `shared/compartilhar`.
- **Puxar para atualizar** é opção da `Tela` do kit (`aoAtualizar`, `atualizando`), ligada pelo `usePuxar`. O giro só aparece quando a pessoa puxou, não quando a busca recarrega sozinha. Vale em Explorar, Agenda e "Chegou o dia". O gesto é atalho: o leitor de tela não o alcança, então cada tela mantém outro caminho ("Tentar de novo", "Atualizar", ou a Agenda que se atualiza sozinha ao voltar para o app).
- **Agenda ao lado no dobrável aberto**, como o Explorar (ADR 0045): a sessão abre na coluna da direita, a lista marca a sessão aberta (`selected` e borda da marca) e o topo do detalhe diz "Fechar a palestra". Fechar o aparelho com uma sessão aberta leva o detalhe para a tela inteira.

## Consequências

**Ganhamos**
- Um link que se explica sozinho na conversa, com foto e acessibilidade, e que abre o app em quem já o tem.
- O gesto esperado nas listas, sem tirar o botão de quem não usa gesto.
- A Agenda aproveita a tela grande do mesmo jeito que o Explorar.

**Pagamos**
- O link usa o endereço da API (`EXPO_PUBLIC_API_URL`). Um domínio próprio, com App Links e Universal Links para abrir o app direto do link, fica para quando houver domínio (exige arquivos de verificação servidos nele).
- Quem não tem o app vê a página, mas o botão "Abrir no app" não faz nada sem ele. As lojas entram no botão quando o app estiver publicado.
