# 0032. Testes de ponta a ponta no app nativo com Detox

- Status: Proposta
- Data: 2026-12-19

## Contexto

Os 178 testes do app rodam no Jest, sobre a árvore que a Testing Library renderiza. Eles provam a lógica e a acessibilidade das telas, mas não provam que o app **nativo** funciona: o build de release (minificado, sem Metro), a câmera, o armazenamento seguro, a rede de verdade e o modo avião ficam de fora. O app nunca tinha sido buildado nativo no CI.

Três restrições pesaram:

- **Versões.** O app está no Expo 58 (React Native 0.88). A matriz oficial do Detox vai do RN 0.77 ao 0.84. O plugin da comunidade (`@config-plugins/detox`) declara suporte só até o Expo 53.
- **Prebuild.** O projeto usa geração nativa contínua (sem `android/` e `ios/` no git). Qualquer mudança nativa tem de vir de um plugin de configuração.
- **Acessibilidade como regra (ADR 0020).** O teste não deve ser um caminho que só o robô conhece.

## Decisão

- **Detox, no Android primeiro**, rodando no GitHub Actions num emulador API 34, contra o **build de release** e com a **API e o PostgreSQL reais** (subidos pelo `npm run dev -- --sem-app`). O código de acesso sai do log da API em modo `dev`, como acontece com quem desenvolve.
- **Plugin de configuração próprio** (`apps/mobile/plugins/com-detox.js`) no lugar do pacote da comunidade, que:
  - acrescenta blocos no fim dos arquivos Gradle em vez de editar com expressões regulares;
  - inclui as regras de ProGuard do Detox no release. O pacote da comunidade procura `proguard-android.txt`, mas o Expo 58 gera `proguard-android-optimize.txt`, então as regras não entrariam e o Detox travaria no release minificado.
  - mantém `kotlin.**` e `kotlinx.coroutines.**` no APK do app (regra gerada pelo próprio plugin). O APK de teste usa essas classes do app, e as regras do Detox 20.51.4 não cobrem `kotlin.coroutines.intrinsics`: sem isso, o teste cai em `ReactNativeIdlingResources.registerAll` com `NoClassDefFoundError`. Não é incompatibilidade com o RN 0.88.
- **Só no build de teste.** `app.config.ts` liga o plugin com `E2E=1`. O app da loja não leva o runner de testes nem a liberação de HTTP sem TLS para `10.0.2.2`.
- **Seleção pelo que a pessoa vê ou ouve.** Botão pelo texto, campo, caixa, opção e imagem pelo rótulo acessível. `testID` só nas abas, porque o texto delas se repete no título da tela. Se o teste não acha um controle pelo nome, o TalkBack também não acha.
- **Jornadas, não telas.** Cada arquivo é uma pessoa usando o app do começo ao fim, ligado às features em Gherkin: entrar com código (01), inscrever-se pedindo Libras (02) e mostrar o ingresso em modo avião depois de fechar o app (04).

## Alternativas consideradas

- **Maestro.** É o que a documentação do Expo recomenda e roda no EAS Workflows. Os testes ficam em YAML, caixa-preta, sem build especial. Fica como plano B se o Detox não se estabilizar no RN 0.88. Perde a sincronização automática com a ponte do React Native (o Detox espera a rede, os timers e as animações), que é o que tira a instabilidade de testes com API real.
- **API falsa no E2E.** Seria mais rápido e estável, mas repetiria o que o Jest já cobre. A troca vale quando a suíte passar de cerca de 10 minutos ou quando a instabilidade passar de 1 falha a cada 20 execuções.

## Consequências

- O CI ganha um job de 25 a 40 minutos (build nativo + emulador), só em PR que mexe no app, na API ou nos pacotes.
- O rótulo acessível vira contrato de teste: trocar um texto quebra o teste. Quando o app ganhar outro idioma, as jornadas passam a ler os textos do mesmo catálogo de traduções do app.
- iOS roda no simulador (seção abaixo). Instalar em aparelho continua exigindo conta de desenvolvedor Apple.
- Estar fora da matriz oficial do Detox é risco aceito e monitorado: a versão fica fixa (`20.51.4`) e qualquer atualização do Expo passa por este job.

## iOS (adendo, 2026-12-19)

- **Simulador, sem conta Apple.** O build sai com `xcodebuild -sdk iphonesimulator` em Release (o mesmo bundle minificado, sem Metro) e assinatura ad hoc (`CODE_SIGN_IDENTITY=-`, o "Sign to Run Locally"), que não pede conta. Sem nenhuma assinatura (`CODE_SIGNING_ALLOWED=NO`) o app não ganha entitlements, o Keychain recusa com `errSecMissingEntitlement` e o `expo-secure-store` falha.
- **O teste achou um bug do app.** A leitura do token no Keychain ficava fora do `try` na abertura do app: se o Keychain falhasse, a sessão ficava em "carregando" e a tela, em branco para sempre. Agora a falha vira "anônimo" (a pessoa entra de novo) e vai para o monitoramento. No aparelho isso pode acontecer, por exemplo, com o Keychain indisponível logo depois de reiniciar.
- **Nada de nativo novo.** O Expo já gera o `Info.plist` com `NSAllowsLocalNetworking`, o que libera HTTP para `localhost` também no release. O plugin `com-detox.js` continua só com o Android.
- **Workflow próprio** (`.github/workflows/e2e-ios.yml`, runner `macos-26`, simulador iPhone 17). O PostgreSQL vem do Homebrew, porque o runner macOS não tem Docker; o `scripts/dev.ts` já acha os binários em `/opt/homebrew/opt`. Em PR, só roda quando `apps/mobile/**` muda: minuto de macOS custa 10x o de Linux. A master roda sempre.
- **Jornada sem internet só no Android.** O simulador usa a rede do Mac e não tem comando para cortá-la. O teste aparece como pulado no iOS (`soAndroid` em `e2e/apoio.ts`) em vez de simular a falta de rede derrubando a API, o que testaria outra coisa (servidor fora, não aparelho offline).
- **Seletores.** Na nova arquitetura (Fabric), a view acessível no iOS é `RCTViewComponentView` e o campo é `RCTUITextField`; o desempate por tipo de `campo` e `controle` usa esses nomes.
