# 0059: Limite de requisições por pessoa, com teto por rede

- **Status:** aceito
- **Data:** 2027-01-01
- **Substitui em parte:** a cota geral por IP do [ADR 0033](0033-limite-de-requisicoes-por-ip.md). O resto dele continua valendo.

## Contexto

O limite contava 120 requisições por minuto por IP. No Wi-Fi de um evento, todo mundo sai pelo mesmo IP: no teste com cinco aparelhos atrás da mesma rede, o app de uma pessoa já era barrado pelo uso das outras. É justamente no dia do evento que isso não pode acontecer.

## Decisão

- **Quem entrou tem a própria cota:** 120 por minuto por sessão (`LIMITE_POR_MINUTO`). Na memória fica só um resumo SHA-256 da sessão, nunca a sessão.
- **Quem não entrou divide a cota do IP,** com o mesmo valor.
- **Teto por rede:** 3.000 por minuto por IP (`LIMITE_POR_REDE_POR_MINUTO`), somando todas as pessoas. Ele segura quem inventa sessões para escapar da cota.
- **Pedir e usar o código de acesso** continua com 10 por minuto por IP (`LIMITE_SENSIVEIS_POR_MINUTO`), porque cada pedido manda um e-mail.

## Consequências

- Um IP sozinho pode fazer mais requisições do que antes (3.000 em vez de 120). Cada uma com sessão inventada custa uma consulta ao banco e termina em 401.
- Se muita gente for **entrar** ao mesmo tempo no mesmo Wi-Fi, a cota do código de acesso ainda segura a fila. Peça para entrarem antes do dia, ou aumente `LIMITE_SENSIVEIS_POR_MINUTO` no dia do evento.
- O contador continua no processo: com mais de uma instância, cada uma conta sozinha.
