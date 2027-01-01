# Post: E2E nativo no Expo 58

Rascunho para o LinkedIn. Cerca de 190 palavras. Escrito em novembro de 2026, com os números e o nome daquela época.

---

Meu app tinha 248 testes passando e nenhuma prova de que o APK de release abria.

No Acessa Evento, um app de eventos acessível em Expo 58 e React Native 0.88, coloquei o Detox para rodar o binário de verdade no CI, com API e PostgreSQL reais: login, inscrição com intérprete de Libras e o ingresso aberto sem internet.

O plugin da comunidade parou no Expo 53, então escrevi um config plugin próprio, ligado só no build de teste. Depois vieram três falhas no CI:

1. O Gradle estourou memória no R8.
2. O app abria e o Detox não conectava. O motivo estava no logcat: o R8 tinha removido as coroutines do Kotlin que o runner usa. Não era o RN 0.88, era minificação.
3. Um seletor por rótulo achava duas views no Android.

Com as três resolvidas, o job levava 15 minutos. Então o CI passou a calcular a impressão digital do código nativo. Se o PR só muda JavaScript, ele reaproveita o APK em cache e troca só o bundle. Caiu para 4 minutos.

A lição que fica: ler o log inteiro antes de culpar a versão do framework.

Código e decisões: github.com/ccpnexatech/acessa-evento
