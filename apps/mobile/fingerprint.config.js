/**
 * Impressão digital do nativo (@expo/fingerprint), usada pelo CI para decidir
 * se reaproveita o APK do E2E ou faz o build nativo completo (ADR 0034).
 *
 * O padrão já cobre app.json/app.config.ts, plugins do Expo, bibliotecas com
 * código nativo e a versão do Expo. Aqui entra o que só o build E2E usa e que
 * o padrão não enxerga: o plugin local do Detox e a versão do Detox (o .aar
 * entra no APK de teste, mas o Detox não é autolinkado).
 *
 * @type {import('@expo/fingerprint').Config}
 */
module.exports = {
  extraSources: [
    { type: 'dir', filePath: 'plugins', reasons: ['plugin local do Detox (E2E)'] },
    { type: 'file', filePath: '.detoxrc.js', reasons: ['comando de build do Detox'] },
    { type: 'contents', id: 'versao-detox', contents: require('detox/package.json').version, reasons: ['Detox nativo'] },
    // O bundle JS é trocado pelo repack, mas a URL da API e o evento são lidos no build.
    { type: 'contents', id: 'ambiente-e2e', contents: `${process.env.EXPO_PUBLIC_API_URL ?? ''}|${process.env.EXPO_PUBLIC_EVENTO ?? ''}`, reasons: ['ambiente do build E2E'] },
  ],
};
