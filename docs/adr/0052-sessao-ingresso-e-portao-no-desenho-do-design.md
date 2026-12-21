# 0052. Sessão, ingresso e portão da equipe no desenho do design

- Status: Aceita
- Data: 2026-12-20
- Complementa: [ADR 0051](0051-agenda-do-design-e-pecas-em-arquivos-proprios.md) (agenda e peças em arquivos próprios)

## Contexto

Depois da Agenda, três telas ainda eram as antigas: a sessão era uma pilha de cartões iguais, o ingresso tinha uma faixa na cor da marca com estilo inline, e o portão da equipe era um formulário, sem mostrar quantas pessoas já entraram.

## Decisão

- **Sessão** como o board "Sessão": selos no topo (com "Ao vivo" enquanto acontece), quem fala com rosto e cargo, três números lado a lado (começa, duração, onde) e as informações de acesso num cartão com ícones. Duração e "ao vivo" são regras puras no `modelo.ts` (`duracao`, `acontecendoAgora`).
- **Ingresso** como um ticket: faixa escura com o tipo e o evento, QR grande num quadro branco, nome do crachá e o selo verde "Disponível sem internet". A peça mora em `CartaoDoIngresso.tsx`.
- **Portão da equipe** como o board "Equipe": número grande de entradas sobre inscritos, a fila deste aparelho com ícone e cor, e as últimas entradas numa lista em cartão. O total e a lista vêm de uma regra pura (`entradasDoEvento`), a partir do pacote baixado e das entradas deste aparelho; funciona sem internet.
- As peças novas usam só classes do preset e ficam uma por arquivo.

## Consequências

**Ganhamos**
- As quatro telas mais usadas no dia do evento têm a mesma linguagem visual do design.
- O portão mostra o andamento da entrada sem precisar de internet.

**Pagamos**
- O gráfico de entradas por hora do design fica para quando a API mandar as leituras agregadas; hoje o portão só sabe a primeira entrada de cada pessoa.
- A foto do palestrante e a foto da sessão do design ainda não existem na API; a sessão mostra as iniciais.
