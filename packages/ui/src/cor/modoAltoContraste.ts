/** A cartela no alto contraste: branco e preto, marca e status a 7:1 ou mais; vence a marca do evento. */
import type { Cartela } from './cartela.ts';
import { chaves } from './chaves.ts';
import type { NomeChave } from './chaves.ts';
import { ateTodos, coresDeStatus, matizDoDestaque, tintas } from './matiz.ts';
import { hexParaLch, lch } from './oklch.ts';

export function altoContraste(nome: NomeChave): Cartela {
  const { c: c0, h } = hexParaLch(chaves[nome]);
  const branco = '#ffffff';
  const superficieSuave = lch(0.95, 0, h);
  const marcaSuave = lch(0.95, 0.02, h);
  const status = (hs: number): readonly [string, string] => [ateTodos(0.4, 0.12, hs, [branco, superficieSuave], 7, -1), branco];
  return {
    chave: nome, modo: 'alto-contraste',
    fundo: branco, superficie: branco, superficieSuave,
    texto: '#000000',
    textoSuave: ateTodos(0.3, 0, h, [branco, superficieSuave], 10, -1),
    borda: '#000000',
    trilho: lch(0.9, 0, h),
    desligado: branco,
    bordaControle: '#000000',
    marca: ateTodos(c0 < 0.01 ? 0.1 : 0.35, c0, h, [branco, superficieSuave, marcaSuave], 10, -1),
    sobreMarca: branco,
    marcaClara: branco,
    marcaSuave,
    sobreMarcaSuave: ateTodos(0.3, c0, h, [marcaSuave, branco], 10, -1),
    marcaForte: ateTodos(0.25, c0, h, [branco, marcaSuave], 12, -1),
    destaque: lch(0.86, 0.17, matizDoDestaque(h)),
    sobreDestaque: '#000000',
    ...coresDeStatus(status),
    tintas: tintas(h, () => ({ fundo: branco, texto: '#000000' })),
    foco: '#0000ee',
  };
}
