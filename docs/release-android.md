# Release Android white-label

Como gerar e publicar os AABs assinados de cada marca. A decisão e os trade-offs estão na [ADR 0035](adr/0035-release-android-white-label-com-fastlane-e-eas-local.md).

```
tag android/vX.Y.Z ─▶ validar ─▶ build (matriz por marca, ambiente android-<marca>)
                                   │  fastlane android release marca:<id>
                                   │    credenciais ─▶ eas build --local ─▶ verificar ─▶ publicar*
                                   └▶ atestado SLSA + artefato
                                 ─▶ GitHub Release (AABs + relatórios + SHA256SUMS)
* só com PLAY_JSON_KEY
```

## Marcas

| Marca | Pacote | Perfil do EAS | Ambiente do GitHub |
| --- | --- | --- | --- |
| Acessa Evento | `br.com.ccpnexatech.acessaevento` | `release-acessa-evento` | `android-acessa-evento` |
| Feira Viva (demonstração) | `br.com.ccpnexatech.feiraviva` | `release-feira-viva` | `android-feira-viva` |

A lista oficial é `apps/mobile/marcas/marcas.ts`. Para ver a config de uma marca:

```bash
cd apps/mobile
MARCA=feira-viva npx expo config --type public
```

## Configuração única (uma vez por repositório)

1. **Projeto no EAS.** Em expo.dev, crie **um** projeto para todas as marcas: nome `Acessa Evento`, slug `acessa-evento` (precisa bater com o `app.json`). Copie o Project ID e salve-o como **variável do repositório** `EAS_PROJECT_ID`.
2. **Conta Expo.** Crie um token em Account settings → Access tokens. Salve-o como **secret do repositório** `EXPO_TOKEN`.
3. **URL da API.** É a mesma **variável do repositório** `API_URL_PUBLICA` que o APK de preview usa. O workflow passa o valor para o app como `EXPO_PUBLIC_API_URL`. A release de verdade falha sem ela. O ensaio usa o padrão do app.
4. **Controlador e encarregado de dados.** Variáveis do repositório `CONTROLADOR` (nome e CNPJ de quem publica o app) e `CONTATO_PRIVACIDADE` (e-mail do encarregado). O app mostra as duas nos termos e na privacidade. Sem elas, os textos apontam para a página da loja, o que não basta para a LGPD. Veja [termos e privacidade](termos-e-privacidade.md) e [segurança de dados no Play](seguranca-de-dados-play.md).
5. **Ambiente `ensaio`.** Crie em Settings → Environments, sem segredos e sem proteção.

## Por marca

1. **Gere o keystore de upload** e guarde-o fora do repositório, num cofre de senhas:

   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore feira-viva-upload.jks \
     -alias upload -keyalg RSA -keysize 4096 -validity 10000 \
     -dname "CN=Feira Viva, O=CCP NEXATECH, C=BR"
   ```

2. **Anote a impressão SHA-256** do certificado:

   ```bash
   keytool -list -v -keystore feira-viva-upload.jks -alias upload | grep SHA256
   ```

3. **Crie o ambiente `android-<marca>`** em Settings → Environments. Recomendado:
   - regra de implantação só para tags `android/v*`;
   - você mesmo como revisor obrigatório.
4. **No ambiente, cadastre:**

   | Tipo | Nome | Valor |
   | --- | --- | --- |
   | Secret | `ANDROID_KEYSTORE_BASE64` | `base64 -w0 feira-viva-upload.jks` |
   | Secret | `ANDROID_KEYSTORE_PASSWORD` | senha do keystore |
   | Secret | `ANDROID_KEY_ALIAS` | `upload` |
   | Secret | `ANDROID_KEY_PASSWORD` | senha da chave |
   | Variável | `ANDROID_CERT_SHA256` | impressão do passo 2 (`AB:CD:…`) |
   | Secret (opcional) | `PLAY_JSON_KEY` | JSON da conta de serviço da Play Console |

Sem `PLAY_JSON_KEY`, a pipeline termina no AAB assinado, anexado à GitHub Release. Com ela, envia para a faixa interna da Play como rascunho. A primeira versão de um app novo precisa ser enviada à mão na Play Console, que é quando o pacote é criado.

## Rodar

- **Ensaio** (qualquer branch, sem segredos de assinatura): Actions → `release-android` → Run workflow, com `ensaio` marcado. Gera AABs com keystore descartável, que não servem para a loja, e mostra o resumo de cada marca.
- **Release:**

  ```bash
  git tag android/v1.0.0
  git push origin android/v1.0.0
  ```

- **Local** (com Android SDK, JDK 17 e Ruby 3.4):

  ```bash
  cd apps/mobile
  bundle install
  export EXPO_TOKEN=… EAS_PROJECT_ID=… BUNDLETOOL_JAR=/caminho/bundletool.jar
  RELEASE_ENSAIO=1 bundle exec fastlane android release marca:feira-viva
  ```

## Conferir um AAB baixado

```bash
gh attestation verify feira-viva.aab --repo ccpnexatech/acessa-evento
sha256sum -c SHA256SUMS
```

## Criar uma marca

1. Acrescente a marca em `apps/mobile/marcas/marcas.ts` e os 4 PNGs em `apps/mobile/marcas/<id>/`:
   - `icon.png`: 1024×1024;
   - `android-icon-foreground.png` e `android-icon-background.png`: quadrados, do mesmo tamanho;
   - `android-icon-monochrome.png`: quadrado.
2. Acrescente o perfil `release-<id>` no `eas.json`, com `extends: release-base`, e `MARCA` e `EXPO_PUBLIC_EVENTO` em `env`.
3. Rode `npx jest src/testes/marcas.test.ts`. Ele aponta pacote repetido, ícone faltando ou perfil sem marca.
4. Crie o ambiente `android-<id>` no GitHub, seguindo "Por marca" acima.
