# 0035. Release Android white-label: Fastlane orquestrando o EAS local, um keystore por marca

- Status: Proposta
- Data: 2026-12-19

## Contexto

O app precisa sair com mais de uma marca (white-label): o mesmo código, com nome, pacote, ícone e evento diferentes para cada cliente. Até aqui, o único build de loja era o perfil `production` do `eas.json` (ADR 0024), disparado à mão, sem assinatura controlada pelo projeto e sem conferência do que foi gerado.

Restrições:

- **Só Android.** Não há conta de desenvolvedor Apple; iOS fica fora deste ciclo.
- **Custo zero.** O plano grátis do EAS tem fila e um limite mensal de builds na nuvem.
- **Geração nativa contínua.** Não há `android/` no git (ADR 0032). Tudo que muda por marca tem de vir do app config.
- **A chave de assinatura é o ativo mais sensível do app.** Perder a chave de upload trava atualizações até a Google aceitar uma nova. Se ela vazar, alguém pode publicar no lugar do dono.

## Decisão

- **A marca é escolhida no build, pela variável `MARCA`.** `apps/mobile/marcas/marcas.ts` lista as marcas: id, nome, pacote, esquema e ícones. O `app.config.ts` aplica a marca por cima do `app.json`. Sem `MARCA`, sai a marca original, idêntica ao `app.json` (um teste garante isso). Uma marca desconhecida para o build com erro, em vez de cair na marca padrão.
- **Um perfil do EAS por marca** (`release-<id>`, herdando `release-base`): AAB de loja (`app-bundle`), `credentialsSource: local` e o evento da marca. Um teste exige um perfil para cada marca e nenhum perfil sem marca.
- **Build local no runner do GitHub, não na nuvem do EAS.** O `eas build --local` roda no próprio job. Usa os mesmos perfis, então a nuvem do EAS continua como plano B sem mudar nada.
- **Fastlane orquestra** as quatro etapas, cada uma uma lane, todas com `marca:`:
  1. `credenciais`: escreve o keystore da marca numa pasta temporária fora do repositório e gera o `credentials.json`, com permissão `600`. Os dois são apagados no fim, mesmo em caso de erro.
  2. `build`: `eas build --local`, com a versão do `eas-cli` fixa.
  3. `verificar`: confere o AAB antes de qualquer upload:
     - o pacote e o `versionName` batem com o app config da marca (lido com `expo config`, sem lista duplicada);
     - o `versionCode` é válido;
     - a assinatura passa no `jarsigner`, sem entrada sem assinatura nem certificado vencido. O `-strict` fica de fora porque recusa qualquer chave autoassinada, e toda chave de upload do Android é;
     - o certificado bate com a impressão SHA-256 esperada da marca. Isso pega keystore trocado entre marcas;
     - a URL da API está dentro do bundle JS.

     Ela gera um relatório JSON com hash e certificado.
  4. `publicar`: envia para a faixa interna da Play como rascunho, só se houver `PLAY_JSON_KEY`. Sem a chave, pula.
- **Um keystore de upload por marca**, cada um num ambiente do GitHub (`android-<marca>`) que só libera os segredos daquela marca e pode exigir aprovação. O `versionCode` fica no EAS (`appVersionSource: remote`), separado por pacote.
- **Workflow `release-android` com três modos:**
  - `pull_request`: só valida, em segundos: testes das marcas, Fastfile, `actionlint` e `zizmor`.
  - `workflow_dispatch` em **ensaio**, que é o padrão: gera um keystore descartável e prova a pipeline inteira sem tocar nas chaves reais.
  - **tag `android/v*`**: release de verdade. Gera os AABs, a GitHub Release com `SHA256SUMS` e o atestado de proveniência (SLSA) de cada AAB.

  A tag é separada das tags de fase do repositório (`v0.x`), para que marcar uma fase não dispare uma release.
- **Endurecimento do pipeline que assina:**
  - ações fixadas por SHA de commit;
  - `permissions: {}` no topo e permissões só por job;
  - `persist-credentials: false`;
  - nenhum cache no job de build, porque um cache envenenado por outro workflow entraria no AAB assinado;
  - `bundletool` e `actionlint` baixados com hash conferido;
  - `Gemfile.lock` congelado.

## Alternativas consideradas

- **Nuvem do EAS** (`eas build` sem `--local`). Não pede Android SDK nem Gradle no runner e o EAS guarda as credenciais. Perde porque o plano grátis tem fila e limite mensal. Duas marcas por release dobram o consumo, e a chave sairia do controle do projeto. Continua disponível com os mesmos perfis.
- **Gradle direto, sem EAS** (`expo prebuild` + `bundleRelease`, com a assinatura injetada por plugin). Dispensa a conta Expo (`EXPO_TOKEN`). Perde porque reimplementa o que o EAS já faz (assinatura, `versionCode` remoto) e afasta o projeto do caminho que a documentação do Expo mantém.
- **Um keystore para todas as marcas.** Menos segredos para gerenciar. Perde porque um vazamento afeta todos os clientes, e uma marca não pode mudar de dono na Play sem levar a chave das outras junto.
- **Product flavors do Android.** É o padrão em apps nativos. No Expo, exigiria editar o Gradle gerado e deixa o EAS sem conseguir ler nem incrementar a versão (o `autoIncrement` não funciona com vários flavors).
- **Tema da marca em tempo de execução.** Um APK só, com a marca escolhida ao abrir. Não serve para white-label: cada cliente quer o próprio nome e ícone na loja, e isso exige pacotes diferentes.

## Consequências

**Ganhamos**
- Uma marca nova é uma entrada em `marcas.ts`, quatro PNGs, um perfil no `eas.json` e um ambiente no GitHub. Os testes apontam o que faltar antes do build.
- O AAB que sai do CI foi conferido (pacote, versão, chave, API) e tem origem verificável (`gh attestation verify`).
- O ensaio prova a pipeline em qualquer branch sem expor as chaves.

**Pagamos**
- O job de build leva de 20 a 30 minutos por marca, sem cache, de propósito. Com `max-parallel: 2`, duas marcas rodam juntas.
- Mais segredos para gerenciar: 4 por marca, mais o `EXPO_TOKEN`. O guia `docs/release-android.md` lista quais são e como gerar cada um.
- A conta Expo continua necessária, mesmo no build local: o `eas build --local` confere o projeto e guarda o `versionCode`.
- O Fastlane traz Ruby para o projeto. A versão fica travada no `Gemfile.lock`.
- Os ícones da marca "Feira Viva" são de demonstração, gerados por código. Uma marca real traz os ícones do cliente.
