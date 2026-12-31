# 0057: Banco de teste separado, cheio de exemplos

- **Status:** aceito
- **Data:** 2026-12-31

## Contexto

Para testar telas e casos de uso com volume é preciso ter muitos eventos, ingressos, entradas e opiniões. As sementes de `db/sementes` rodam em todo deploy de produção, então dado falso ali apareceria para o público.

## Decisão

- Os exemplos ficam em `apps/api/db/demonstracao/`, fora das sementes, e entram só pelo comando `npm run demonstracao -w apps/api`.
- O comando exige `AMBIENTE=teste` e recusa um banco que tenha qualquer conta que não seja de exemplo.
- O banco de teste é uma cópia separada, com chaves próprias. As chaves de produção não são usadas nele.
- Nomes, organizações, números e opiniões são inventados. Os e-mails usam o domínio reservado `exemplo.invalid`, que não recebe mensagem.
- As contas de exemplo entram com o código fixo de `CODIGO_DE_TESTE`, já que não recebem e-mail. A API não sobe com essa variável fora de `AMBIENTE=teste`, e o código só vale para o domínio `exemplo.invalid`.
- O teste intenso (`e2e/intenso`) põe cinco simuladores Android ao mesmo tempo nesse servidor, por 30 minutos: quem chega, quem participa, a portaria, a equipe e quem organiza. Roda à mão pelo workflow `e2e-android`, com a opção `intenso`.
- O app desliga o GWP-ASan do Android (`plugins/sem-gwp-asan.js`): no teste intenso, ele derrubou o app três vezes ao inspecionar a pilha do Hermes.

## Consequências

- São 30 eventos de 2025 a 2027: já realizados, em andamento, lotado com lista de espera, adiado, cancelado, em conferência e rascunho.
- Rodar de novo não duplica. Para recomeçar, apague o banco de teste e copie outra vez.
- Os eventos têm data fixa. Com o tempo, os de 2027 também passam, e o arquivo precisa de datas novas.
