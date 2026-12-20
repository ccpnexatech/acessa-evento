/**
 * O kit é a única fonte de cor (ADR 0039). Este script escreve em
 * `@acessa-evento/tokens` as cores geradas pela chave padrão (tokens.json)
 * e a cor de marca de cada chave da paleta (paleta.ts), para que quem ainda
 * lê os tokens receba exatamente o que o gerador calcula.
 *
 *   node scripts/sincronizar-tokens.ts            escreve
 *   node scripts/sincronizar-tokens.ts --conferir falha se estiver diferente
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHAVE_PADRAO, gerarCartela, modos, nomesDasChaves } from '../src/cor/gerar.ts';
import { coresLegadas, temaDoModo } from '../src/cor/legado.ts';

const raiz = fileURLToPath(new URL('../../tokens/', import.meta.url));
const conferir = process.argv.includes('--conferir');
const diferentes: string[] = [];

function salvar(caminho: string, atual: string, novo: string): void {
  if (atual === novo) return;
  if (conferir) diferentes.push(caminho);
  else writeFileSync(caminho, novo);
}

// tokens.json: "surface-000" → surface000, valor por tema.
const caminhoJson = `${raiz}tokens.json`;
const json = readFileSync(caminhoJson, 'utf8');
const cartelas = Object.fromEntries(modos.map((m) => [temaDoModo[m], coresLegadas(gerarCartela(CHAVE_PADRAO, m))]));
const novoJson = json.replace(/\{"name": "([a-z0-9-]+)", "value": \{"light": "#[0-9a-fA-F]{6}", "dark": "#[0-9a-fA-F]{6}", "alto-contraste": "#[0-9a-fA-F]{6}"\}/g, (trecho, nome: string) => {
  const chave = nome.replace(/-([a-z0-9])/g, (_, l: string) => l.toUpperCase()) as keyof (typeof cartelas)['light'];
  const v = (tema: string): string => (cartelas[tema]?.[chave] ?? '').toLowerCase();
  if (!v('light')) return trecho;
  return `{"name": "${nome}", "value": {"light": "${v('light')}", "dark": "${v('dark')}", "alto-contraste": "${v('alto-contraste')}"}`;
});
salvar(caminhoJson, json, novoJson);

// paleta.ts: fundo = marca da chave, texto = o que se escreve sobre ela.
const caminhoPaleta = `${raiz}src/paleta.ts`;
const paleta = readFileSync(caminhoPaleta, 'utf8');
const blocos = modos.map((m) => {
  const linhas = nomesDasChaves.map((n) => {
    const c = gerarCartela(n, m);
    return `    ${n}: { fundo: '${c.marca.toLowerCase()}', texto: '${c.sobreMarca.toLowerCase()}' },`;
  });
  return `  '${temaDoModo[m]}': {\n${linhas.join('\n')}\n  },`;
});
const objeto = `export const paleta: Readonly<Record<Tema, Readonly<Record<NomeDaPaleta, CorDaPaleta>>>> = {\n  // Gerado por packages/ui/scripts/sincronizar-tokens.ts a partir das chaves do kit. Não edite à mão.\n${blocos.join('\n')}\n};`;
const novaPaleta = paleta.replace(/export const paleta:[\s\S]*?\n\};/, objeto);
salvar(caminhoPaleta, paleta, novaPaleta);

if (diferentes.length) {
  process.stderr.write(`Tokens fora de sincronia com o kit: ${diferentes.join(', ')}.\nRode: npm run sincronizar -w packages/ui\n`);
  process.exit(1);
}
