/** A cartela no modo escuro: fundo quase preto, marca clareada até 4,6:1 sobre todas as superfícies. */
import type { Cartela } from './cartela.ts';
import { chaves } from './chaves.ts';
import type { NomeChave } from './chaves.ts';
import { ateContraste } from './contraste.ts';
import { ateTodos, coresDeStatus, matizDoDestaque, puxar, tintas } from './matiz.ts';
import { hexParaLch, lch } from './oklch.ts';

export function escuro(nome: NomeChave): Cartela {
  const { c: c0, h } = hexParaLch(chaves[nome]);
  const fundo = lch(0.16, 0.008, h);
  const superficie = lch(0.21, 0.01, h);
  const superficieSuave = lch(0.27, 0.012, h);
  // A chave sem cor (tinta) vira botão quase branco no escuro (ADR 0056).
  const neutra = c0 < 0.01;
  const marcaSuave = lch(0.32, neutra ? c0 : 0.05, h);
  const sobreMarcaSuave = ateContraste(0.85, neutra ? c0 : 0.06, h, marcaSuave, 7, 1);
  const status = (hs: number): readonly [string, string] => {
    const matiz = puxar(h, hs);
    const suave = lch(0.28, 0.05, matiz);
    return [ateTodos(0.75, 0.12, matiz, [fundo, superficieSuave, suave], 4.6, 1), suave];
  };
  return {
    chave: nome, modo: 'escuro',
    fundo, superficie, superficieSuave,
    texto: lch(0.96, 0.006, h),
    textoSuave: ateTodos(0.7, 0.01, h, [fundo, superficie, superficieSuave], 4.6, 1),
    borda: lch(0.33, 0.012, h),
    trilho: lch(0.34, 0.012, h),
    desligado: ateTodos(0.5, 0.015, h, [fundo, superficie], 3, 1),
    bordaControle: ateTodos(0.55, 0.015, h, [fundo, superficie], 3, 1),
    marca: ateTodos(neutra ? 0.94 : 0.78, Math.min(c0, 0.14), h, [fundo, superficie, superficieSuave], 4.6, 1),
    sobreMarca: fundo,
    marcaClara: lch(0.24, neutra ? c0 : 0.03, h),
    marcaSuave, sobreMarcaSuave,
    marcaForte: sobreMarcaSuave,
    destaque: lch(0.84, 0.14, matizDoDestaque(h)),
    sobreDestaque: lch(0.18, 0.012, h),
    ...coresDeStatus(status),
    tintas: tintas(h, (m) => {
      const f = lch(0.3, 0.04, m);
      return { fundo: f, texto: ateContraste(0.88, 0.05, m, f, 7, 1) };
    }),
    foco: '#8ab4ff',
  };
}
