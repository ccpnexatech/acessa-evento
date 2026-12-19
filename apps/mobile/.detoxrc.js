/**
 * Detox: testes de ponta a ponta no app nativo (ADR 0032).
 * O build de teste é o release de verdade (minificado, sem Metro), com o
 * plugin plugins/com-detox.js ligado por E2E=1 no prebuild.
 *
 *   npm run detox:build -w apps/mobile    # prebuild + APKs do app e do teste
 *   npm run detox:test -w apps/mobile     # emulador já aberto (adb devices)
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
  },
  devices: {
    // Qualquer aparelho ou emulador que o adb enxergue (no CI, o do android-emulator-runner).
    conectado: { type: 'android.attached', device: { adbName: '.*' } },
    emulador: { type: 'android.emulator', device: { avdName: process.env.DETOX_AVD || 'Pixel_7_API_34' } },
  },
  configurations: {
    'android.conectado': { device: 'conectado', app: 'android.release' },
    'android.emulador': { device: 'emulador', app: 'android.release' },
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
