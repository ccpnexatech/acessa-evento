# 0033. Limite de requisições por IP, em memória

- Status: Aceita
- Data: 2026-12-19

## Contexto

A API vai para a internet (ADR 0010). Sem limite, um script pode pedir códigos de acesso em massa: cada pedido dispara um e-mail pago e enche a caixa de alguém. Também pode varrer as rotas públicas até esgotar o plano gratuito. O limite por e-mail que já existe (5 tentativas por código) não segura quem troca de e-mail a cada pedido.

## Decisão

- **Janela fixa de 1 minuto por IP**, com duas cotas: uma **geral** (120 por padrão) e uma **sensível** (10) para `POST /acesso/codigo` e `POST /acesso/entrar`.
- A `/saude` fica de fora, para o monitor de disponibilidade.
- Estourou: `429` com `Retry-After` e Problem Details (`muitas_requisicoes`), como os outros erros.
- **IP real atrás do proxy:** com `CONFIAR_PROXY=1`, vale o **último** item do `X-Forwarded-For`, que é o que o proxy do Render acrescenta. O começo da lista pode ter sido escrito pelo próprio cliente.
- **Ligado sempre em produção.** Fora dela, só com `LIMITE_POR_MINUTO`. Valor `0` desliga.
- **Em memória, sem dependência.** O mapa limpa as janelas vencidas quando passa de 10 mil IPs.

## Consequências

- **O que quebra em escala:** o contador vive no processo. Com N instâncias, o limite real vira N vezes o configurado, e um restart zera tudo. Para uma instância no plano gratuito, isso basta. A troca é pôr o contador no PostgreSQL ou num Redis atrás da mesma interface `Limitador`.
- A janela fixa deixa passar até o dobro da cota na virada do minuto. A janela deslizante custaria mais memória por IP, e a diferença não muda a proteção contra abuso.
- Várias pessoas atrás do mesmo IP (Wi-Fi de um evento) dividem a cota geral. 120 por minuto cobre o uso normal do app, que sincroniza com ETag.
