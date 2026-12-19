/**
 * Detox: testes de ponta a ponta no app nativo (ADR 0032).
 * O build de teste é o release de verdade (minificado, sem Metro), com o
 * plugin plugins/com-detox.js ligado por E2E=1 no prebuild.
 *
 *   npm run detox:build -w apps/mobile    # prebuild + APKs do app e do teste
 *   npm run detox:test -w apps/mobile     # emulador já aberto (adb devices)
 *   npm run detox:build:ios -w apps/mobile  # macOS: prebuild + .app do simulador (sem conta Apple)
 *   npm run detox:test:ios -w apps/mobile
 *
 * @type {Detox.DetoxConfig}
 */
module.exports = {
  testRunner: {
    args: { $0: 'jest', config: 'e2e/jest.config.js' },
    jest: { setupTimeout: 240_000 },
  },
  apps: {
    'android.release': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/release/app-release.apk',
      testBinaryPath: 'android/app/build/outputs/apk/androidTest/release/app-release-androidTest.apk',
      build:
        'cd android && ./gradlew :app:assembleRelease :app:assembleAndroidTest -DtestBuildType=release -PreactNativeArchitectures=x86_64 && cd ..',
    },
    // Simulador não exige conta Apple: assinatura ad hoc ("-", Sign to Run Locally).
    // Sem nenhuma assinatura o app não ganha entitlements e o Keychain recusa
    // (errSecMissingEntitlement), o que quebra o expo-secure-store.
    'ios.release': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Release-iphonesimulator/AcessaEvento.app',
      build:
        'xcodebuild -workspace ios/AcessaEvento.xcworkspace -scheme AcessaEvento -configuration Release -sdk iphonesimulator -destination "generic/platform=iOS Simulator" -derivedDataPath ios/build CODE_SIGN_IDENTITY=- CODE_SIGN_STYLE=Manual DEVELOPMENT_TEAM= -quiet',
    },
  },
  devices: {
    // Qualquer aparelho ou emulador que o adb enxergue (no CI, o do android-emulator-runner).
    conectado: { type: 'android.attached', device: { adbName: '.*' } },
    emulador: { type: 'android.emulator', device: { avdName: process.env.DETOX_AVD || 'Pixel_7_API_34' } },
    simulador: { type: 'ios.simulator', device: { type: process.env.DETOX_SIMULADOR || 'iPhone 17' } },
  },
  configurations: {
    'android.conectado': { device: 'conectado', app: 'android.release' },
    'android.emulador': { device: 'emulador', app: 'android.release' },
    'ios.simulador': { device: 'simulador', app: 'ios.release' },
  },
  artifacts: {
    rootDir: 'e2e/artefatos',
    plugins: {
      log: 'failing',
      screenshot: { shouldTakeAutomaticSnapshots: true, keepOnlyFailedTestsArtifacts: true },
      uiHierarchy: 'enabled',
    },
  },
};
