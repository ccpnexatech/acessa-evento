# 0042. Vitrine de eventos com categoria, termos-chave e busca

- Status: Aceita
- Data: 2026-12-20

## Contexto

Quem abre o app pela primeira vez cai numa lista de eventos com nome, data e local, sem como procurar ou filtrar além de "Com Libras". O teste do Caio apontou: lista seca, sem busca, sem categoria, sem termos-chave. A página do evento também não dizia quem organiza, embora a mesa organizadora já exista no banco (`mesa_organizadora`, migração 0014).

## Decisão

- **Categoria** do evento numa lista fechada: congresso, feira, festival, show, curso, esporte, cultura e encontro. No banco a coluna se chama `tipo`, porque `categoria` já é o que a pessoa é no evento ([ADR 0026](0026-credencial-e-regras-de-zona-fora-do-qr.md)). Cada categoria tem rótulo e gravura no app. Uma categoria nova exige migração.
- **Termos-chave:** até 8 palavras por evento, de 2 a 30 letras, guardadas em minúsculas e sem repetição.
- **Busca no servidor:** `GET /eventos?q=` procura no nome, no local e nos termos, sem acento e sem diferenciar maiúsculas (`sem_acento`). A busca começa a partir de 2 letras, e `%` e `_` não funcionam como curinga. `?tipo=` filtra pela categoria e se combina com `?recurso=`.
- **Ordem:** os eventos que ainda não acabaram vêm primeiro, por data. Os que já acabaram vão para o fim. Eventos de demonstração ficam fora da vitrine, como já dizia o [ADR 0025](0025-organizacao-acima-do-evento-e-varios-papeis.md).
- **Página do evento:** traz o nome da organização (`organizacao_do_evento`) e a mesa organizadora, só com quem a equipe marcou para aparecer.
- **Sementes:** a vitrine ganha 7 eventos fictícios, um de cada categoria, para a lista e a busca terem o que mostrar.

## Consequências

**Ganhamos**
- A pessoa encontra eventos pelo que procura ("forró", "Juazeiro", "libras"), e o app pode mostrar cartões com categoria e gravura.
- A organização define a categoria e os termos ao criar e ao editar o evento, pelas rotas que já existem.

**Pagamos**
- A busca faz varredura completa (`like`) numa lista pequena. Se a vitrine passar de alguns milhares de eventos, a busca vai precisar de um índice trigram.
