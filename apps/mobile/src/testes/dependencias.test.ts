/**
 * Dependências nativas que precisam andar juntas. O Worklets confere, ao abrir
 * o app, se o código JS e o plugin do Babel que o compilou têm a mesma versão;
 * com duas cópias no node_modules, o app quebra no aparelho ("Mismatch between
 * JavaScript code version and Worklets Babel plugin version"), e nenhum teste
 * de unidade via. Aqui a conferência roda antes do build.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const RAIZ = join(__dirname, '..', '..');

function versaoVistaDe(pacote: string, origem: string): string {
  const caminho = require.resolve(`${pacote}/package.json`, { paths: [origem] });
  return (JSON.parse(readFileSync(caminho, 'utf8')) as { version: string }).version;
}

describe('dependências nativas', () => {
  it('o Worklets do app é o mesmo que o plugin do Babel usa e o que o SDK do Expo pede', () => {
    const presetDoExpo = dirname(require.resolve('babel-preset-expo/package.json', { paths: [RAIZ] }));
    const pedidas = JSON.parse(readFileSync(require.resolve('expo/bundledNativeModules.json', { paths: [RAIZ] }), 'utf8')) as Record<string, string>;
    const doApp = versaoVistaDe('react-native-worklets', RAIZ);
    expect(versaoVistaDe('react-native-worklets', presetDoExpo)).toBe(doApp);
    expect(versaoVistaDe('react-native-worklets', dirname(require.resolve('react-native-reanimated/package.json', { paths: [RAIZ] })))).toBe(doApp);
    expect(pedidas['react-native-worklets']).toBe(doApp);
  });
});
