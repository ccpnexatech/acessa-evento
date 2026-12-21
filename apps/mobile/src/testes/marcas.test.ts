/**
 * Marcas white-label (ADR 0035): o que quebraria a release antes do build.
 * Roda no Jest comum, em segundos; o build nativo de 20 minutos não precisa
 * descobrir que um ícone sumiu ou que duas marcas dividem o mesmo pacote.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ConfigContext, ExpoConfig } from 'expo/config';
import criarConfig from '../../app.config';
import { MARCA_PADRAO, MARCAS, aplicarMarca, marcaPorId } from '../../marcas/marcas';

const RAIZ = join(__dirname, '..', '..');
const appJson = JSON.parse(readFileSync(join(RAIZ, 'app.json'), 'utf8')).expo as ExpoConfig;
const easJson = JSON.parse(readFileSync(join(RAIZ, 'eas.json'), 'utf8')) as {
  build: Record<string, { extends?: string; env?: Record<string, string>; credentialsSource?: string; distribution?: string; android?: { buildType?: string } }>;
};
const marcas = Object.values(MARCAS);

function comAmbiente<T>(vars: Record<string, string | undefined>, fn: () => T): T {
  const antes = process.env;
  // Cópia sem as chaves pedidas; as definidas entram por cima.
  const env: NodeJS.ProcessEnv = { ...antes };
  for (const [chave, texto] of Object.entries(vars)) {
    if (texto === undefined) Reflect.deleteProperty(env, chave);
    else env[chave] = texto;
  }
  process.env = env;
  try {
    return fn();
  } finally {
    process.env = antes;
  }
}

const gerar = (vars: Record<string, string | undefined>): ExpoConfig =>
  comAmbiente(vars, () => criarConfig({ config: structuredClone(appJson) } as ConfigContext));

/** Largura e altura lidas do cabeçalho IHDR do PNG. */
function tamanhoPng(caminho: string): [number, number] {
  const conteudo = readFileSync(join(RAIZ, caminho));
  expect(conteudo.subarray(1, 4).toString('ascii')).toBe('PNG');
  return [conteudo.readUInt32BE(16), conteudo.readUInt32BE(20)];
}

describe('marcas white-label', () => {
  test('sem MARCA, o app sai igual ao app.json (a marca original não muda)', () => {
    const config = gerar({ MARCA: undefined, E2E: undefined, EAS_PROJECT_ID: undefined });
    const { extra, ...resto } = config;
    expect(resto).toEqual(appJson);
    expect(extra).toEqual({ marca: MARCA_PADRAO });
  });

  test('marca desconhecida para o build em vez de cair na padrão', () => {
    expect(() => marcaPorId('nao-existe')).toThrow(/não existe/);
    expect(() => gerar({ MARCA: 'nao-existe' })).toThrow(/não existe/);
  });

  test('pacote, esquema e nome são únicos e válidos', () => {
    const pacote = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;
    for (const marca of marcas) {
      expect(marca.pacote).toMatch(pacote);
      expect(marca.esquema).toMatch(/^[a-z][a-z0-9+.-]*$/);
      expect(marca.id).toMatch(/^[a-z0-9-]+$/);
    }
    for (const campo of ['id', 'pacote', 'esquema', 'nome'] as const) {
      expect(new Set(marcas.map((marca) => marca[campo])).size).toBe(marcas.length);
    }
  });

  test.each(marcas.map((marca) => [marca.id, marca] as const))('%s tem ícones nos tamanhos certos e cor de fundo válida', (_id, marca) => {
    const { icones } = marca;
    expect(tamanhoPng(icones.icone)).toEqual([1024, 1024]);
    const [lf, af] = tamanhoPng(icones.frente);
    expect(lf).toBe(af);
    expect(lf).toBeGreaterThanOrEqual(432);
    expect(tamanhoPng(icones.fundo)).toEqual([lf, af]);
    const [lm, am] = tamanhoPng(icones.monocromatico);
    expect(lm).toBe(am);
    expect(icones.corFundo).toMatch(/^#[0-9A-F]{6}$/);
  });

  test.each(marcas.map((marca) => [marca.id, marca] as const))('%s aplica nome, pacote, esquema e ícone', (id, marca) => {
    const config = gerar({ MARCA: id });
    expect(config.name).toBe(marca.nome);
    expect(config.android?.package).toBe(marca.pacote);
    expect(config.ios?.bundleIdentifier).toBe(marca.pacote);
    expect(config.scheme).toBe(marca.esquema);
    expect(config.android?.adaptiveIcon?.foregroundImage).toBe(marca.icones.frente);
    // O resto do app.json (plugins, permissões bloqueadas) segue igual em toda marca.
    expect(config.plugins).toEqual(appJson.plugins);
    expect(config.android?.blockedPermissions).toEqual(appJson.android?.blockedPermissions);
  });

  test('aplicarMarca não altera a configuração recebida', () => {
    const base = structuredClone(appJson);
    aplicarMarca(base, marcaPorId('feira-viva'));
    expect(base).toEqual(appJson);
  });

  test('EAS_PROJECT_ID e E2E continuam funcionando junto com a marca', () => {
    const config = gerar({ MARCA: 'feira-viva', E2E: '1', EAS_PROJECT_ID: 'id-de-teste' });
    expect(config.extra?.eas).toEqual({ projectId: 'id-de-teste' });
    expect(config.plugins).toContain('./plugins/com-detox.js');
    expect(config.android?.package).toBe(MARCAS['feira-viva']?.pacote);
  });
});

describe('perfis de release no eas.json', () => {
  const perfis = Object.entries(easJson.build).filter(([nome]) => nome.startsWith('release-') && nome !== 'release-base');

  test('toda marca tem perfil release-<id>, e todo perfil aponta para uma marca', () => {
    expect(perfis.map(([nome]) => nome).sort()).toEqual(marcas.map((marca) => `release-${marca.id}`).sort());
    for (const [nome, perfil] of perfis) {
      expect(perfil.extends).toBe('release-base');
      expect(perfil.env?.MARCA).toBe(nome.replace(/^release-/, ''));
      expect(perfil.env?.EXPO_PUBLIC_EVENTO).toMatch(/^[a-z0-9-]+$/);
    }
  });

  test('release-base gera AAB de loja com o keystore da marca, não o do EAS', () => {
    const base = easJson.build['release-base'];
    expect(base?.credentialsSource).toBe('local');
    expect(base?.distribution).toBe('store');
    expect(base?.android?.buildType).toBe('app-bundle');
  });
});
