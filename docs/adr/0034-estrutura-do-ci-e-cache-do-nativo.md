# 0034. Estrutura do CI e cache do build nativo por impressão digital

- Status: Aceita
- Data: 2026-12-19

## Contexto

O CI tinha dois workflows. O `verificar` rodava lint, tipos, testes, integração e auditoria em sequência num job só, e só na master: o PR não recebia o portão de qualidade. O `e2e-android` (ADR 0032) fazia prebuild e Gradle a cada execução, uns 16 minutos, mesmo quando o PR só mexia em JavaScript.

Num app Expo com geração nativa contínua, a maior parte dos PRs não toca o nativo. Refazer o APK nesses casos gasta tempo de fila e não prova nada que o build anterior já não provou.

## Decisão

**Portão de qualidade (`verificar.yml`)**

- Roda em todo PR, na master, na fila de merge e sob demanda. Em PR, um push novo cancela a execução antiga; na master, nada é cancelado.
- Jobs paralelos e com nome em português: `título do PR` (Conventional Commits, porque o título vira a mensagem do squash), `lint`, `tipos`, `unidade` (matriz api, app e pacotes/scripts), `integracao` (PostgreSQL de serviço) e `seguranca` (auditoria).
- Um job final `verificar` depende de todos e falha se algum falhou ou foi cancelado. A proteção da master exige só esse nome: dá para adicionar ou dividir jobs sem mexer na regra do repositório.

**E2E nativo (`e2e-android.yml`)**

- Antes de buildar, o CI calcula a **impressão digital do nativo** com `@expo/fingerprint` (`apps/mobile/fingerprint.config.js`). Ela cobre a configuração do app, os plugins, as bibliotecas com código nativo e a versão do Expo; o arquivo acrescenta o plugin local do Detox, a versão do Detox e o ambiente do build E2E.
- Os dois APKs (app e teste) e a keystore de debug que os assina ficam no cache do Actions com a chave `nativo-e2e-android-<impressão digital>`.
- **PR com o mesmo nativo:** o Gradle não roda. O `@expo/repack-app --js-bundle-only` gera o bundle JavaScript novo, troca dentro do APK do cache e assina de novo com a mesma keystore, então o APK de teste do cache continua válido.
- **Nativo mudou, ou master:** build completo e o cache é gravado. A master nunca reaproveita, como rede de segurança contra uma impressão digital que deixe passar alguma coisa.
- O emulador sobe de um snapshot em cache (AVD API 34) e não grava por cima (`-no-snapshot-save`), então cada execução começa do mesmo estado.
- O resumo do job diz se o build foi completo ou reaproveitado.

**Higiene**

- Toda action fixada por SHA, com a versão em comentário. Uma tag pode ser movida; o SHA não.
- `permissions: contents: read` por padrão, e escrita só onde precisa (CodeQL).
- Dependabot semanal e agrupado (npm de desenvolvimento, npm de produção e actions). Os majors do Expo e do React Native e o Detox ficam de fora: sobem juntos, à mão, seguindo o guia do SDK.
- CodeQL (`security-extended`) em PR, na master e toda semana.

## Alternativas consideradas

- **EAS Build com cache de fingerprint.** O EAS faz o mesmo reaproveitamento como serviço, mas o build de teste do Detox (APK de instrumentação) e a API local no runner ficam mais simples no Actions, e o projeto não depende de cota do EAS para o CI.
- **Cache só do Gradle.** O `setup-gradle` já ajuda, mas o prebuild, a configuração e o R8 continuam rodando. Cai pouco em relação a não buildar.
- **Pular o E2E em PR que só mexe em JavaScript.** É justamente onde a maior parte das regressões de tela entra. Reaproveitar o nativo mantém o teste e corta o custo.

## Consequências

- PR que só mexe em JavaScript deixa de pagar o Gradle (a estimativa é cair de uns 16 para uns 6 minutos). Mudança nativa continua pagando o build completo.
- A impressão digital vira parte do contrato: qualquer coisa que o build nativo leia e o `@expo/fingerprint` não enxergue tem de entrar em `fingerprint.config.js`. A master sempre buildando é o que pega um esquecimento.
- O cache de PR é isolado por branch (regra do Actions); o que a master grava é lido por todos os PRs.
- A regra de proteção da master deve exigir `verificar` e `detox`.
