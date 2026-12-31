// @ts-check
/**
 * Desliga o GWP-ASan, um verificador de memória que o Android 14 em diante liga
 * sozinho em cerca de 1% das aberturas do app. Ele percorre a pilha a cada
 * liberação sorteada e, nas funções do Hermes, passa do fim dela: o app fechava
 * (SIGSEGV em android_unsafe_frame_pointer_chase, ADR 0057). Reavaliar a cada SDK.
 */
const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins');

module.exports = (/** @type {import('expo/config').ExpoConfig} */ config) =>
  withAndroidManifest(config, (mudanca) => {
    const aplicacao = AndroidConfig.Manifest.getMainApplicationOrThrow(mudanca.modResults);
    /** @type {Record<string, string>} */ (aplicacao.$)['android:gwpAsanMode'] = 'never';
    return mudanca;
  });
