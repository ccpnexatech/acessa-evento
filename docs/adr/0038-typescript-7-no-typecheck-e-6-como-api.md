# 0038. TypeScript 7 no typecheck, TypeScript 6 como API para as ferramentas

- Status: Aceita
- Data: 2026-12-20

## Contexto

O Dependabot abriu o PR #17 subindo `typescript` de 5.9.3 para 7.0.2. Todos os jobs do CI quebraram, mas não por causa do código: o `npm ci` parou com `ERESOLVE`, porque o `typescript-eslint` 8.76 (o último, e também o canary) aceita só `typescript >=4.8.4 <6.1.0`.

O TypeScript 7 é o compilador reescrito em Go. O `tsc` é o mesmo de antes para quem roda na linha de comando, mas o pacote não traz mais a API em JavaScript que as ferramentas importam (`ts.createSourceFile`, `ts.transpileModule`). A 7.1 trouxe uma API nova, em outro formato (`typescript/sync`, `typescript/proto`), e o typescript-eslint só vai integrar depois dela ([typescript-eslint#10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940)). O anúncio do TypeScript 7 recomenda instalar o 6 ao lado do 7 justamente para esses casos.

Quem importa o pacote `typescript` neste repositório:

- **typescript-eslint**: o parser usa a API do TypeScript para ler cada arquivo, mesmo sem lint com tipos. Sem a API, o lint não roda.
- **Expo** (`@expo/require-utils`, que carrega o `app.config.ts`): procura `typescript/unstable/sync`, o caminho da 7.0, que a 7.1 renomeou. Ainda carrega por um plano B (o `stripTypeScriptTypes` do Node), mas sem a transpilação completa.
- **jest-expo** e **Metro**: transpilam com Babel e não dependem da versão do TypeScript.
- **Node** (API e scripts): roda `.ts` direto com remoção de tipos (`erasableSyntaxOnly`), também sem depender do TypeScript.

Antes da mudança, as versões já estavam divergentes: 5.9.3 na raiz e ~6.0.3 no app.

## Decisão

- **`typescript` fica na 6.0.3** na raiz e no app (agora a mesma versão nos dois). É a última versão com a API em JavaScript, e é a que o typescript-eslint e o Expo importam.
- **O TypeScript 7 entra como `typescript-7`** (`npm:typescript@7.1.2`) e é ele que faz o typecheck de todos os pacotes.
- **`scripts/tsc.ts` chama o 7 explicitamente.** Os dois pacotes publicam um binário chamado `tsc`, e o npm escolhe um deles para `node_modules/.bin` sem garantia de qual. Todo script `typecheck` passa por esse arquivo, então o CI e o hook de pre-push sempre usam o 7.
- **Dependabot ignora os majors de `typescript`.** O `typescript-7` continua recebendo atualizações normais.

O código não precisou de nenhuma mudança: os cinco projetos (raiz, api, mobile, tokens e xilos) passam no TypeScript 7.1.2 sem erro. O `tsconfig.base.json` já usava o que o 7 exige (`module`/`moduleResolution` `NodeNext`, `strict`, `types` explícito, sem `baseUrl`).

## Alternativas consideradas

- **Subir `typescript` direto para o 7 (o PR do Dependabot).** Quebra o `npm ci` e o lint. Forçar com `--legacy-peer-deps` instalaria, mas o parser do typescript-eslint quebraria em tempo de execução, sem a API.
- **Override do npm só para a árvore do typescript-eslint.** Testado: o npm resolve `typescript` como peer dependency no topo, então o override não cria uma cópia separada e deixa a árvore inválida.
- **Pacote de compatibilidade `@typescript/typescript6` como `typescript`.** Funciona, mas depende de `typescript@^6` como `@typescript/old`, que publica outro `tsc`. A disputa pelo binário continua, com um pacote a mais no meio.
- **Trocar o ESLint por Oxlint ou Biome.** Eles não dependem da API do TypeScript, mas as regras de acessibilidade (ADR 0020) são um plugin de ESLint. Migrar o lint é uma decisão própria, não um efeito colateral de subir o compilador.
- **Fechar o PR e ficar no 5.9/6.0.** Funciona, mas joga fora um ganho que já está disponível sem risco, e deixa as versões divergentes como estavam.

## Consequências

**Ganhamos**

- `npm run typecheck` dos cinco projetos caiu de cerca de 7,3 s para cerca de 1,4 s na mesma máquina. Isso roda em todo pre-push e em todo PR.
- O código está validado no TypeScript 7. Quando o typescript-eslint aceitar a versão, a troca é só de dependência.
- Uma versão só de `typescript` no monorepo, em vez de 5.9 na raiz e 6.0 no app.

**Custo**

- Duas versões do TypeScript instaladas. `npx tsc` pode abrir qualquer uma das duas; o jeito certo é `npm run typecheck` ou `node scripts/tsc.ts`.
- O editor usa o `typescript` do workspace (6.0) para o IntelliSense, então pode haver diferença pequena de diagnóstico em relação ao CI (7.1). Hoje os dois passam sem erro.
- Quando o typescript-eslint aceitar o TypeScript 7: subir `typescript` para o 7, apagar o `typescript-7` e o `scripts/tsc.ts`, voltar os scripts para `tsc -p tsconfig.json`, tirar o ignore do Dependabot e marcar este ADR como substituído.
