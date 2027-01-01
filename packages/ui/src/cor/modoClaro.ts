/** A cartela no modo claro: fundo quase branco, texto quase preto, marca escurecida até 4,6:1. */
import type { Cartela } from './cartela.ts';
import { chaves } from './chaves.ts';
import type { NomeChave } from './chaves.ts';
import { ateContraste } from './contraste.ts';
import { ateTodos, coresDeStatus, matizDoDestaque, puxar, tintas } from './matiz.ts';
import { hexParaLch, lch } from './oklch.ts';

export function claro(nome: NomeChave): Cartela {
  const { l: l0, c: c0, h } = hexParaLch(chaves[nome]);
  // Chave quase sem cor (tinta) não ganha fundo colorido: a cor da tela vem da arte do evento (ADR 0056).
  const neutra = c0 < 0.01;
  const fundo = neutra ? '#f4f4f7' : lch(0.975, 0.004, h);
  const superficie = '#ffffff';
  const superficieSuave = neutra ? '#e9e9ed' : lch(0.935, 0.008, h);
  const marcaSuave = neutra ? '#f0f0f3' : lch(0.93, 0.04, h);
  const sobreMarcaSuave = neutra ? chaves[nome] : ateContraste(0.38, Math.min(c0, 0.08), h, marcaSuave, 7);
  const status = (hs: number): readonly [string, string] => {
    const matiz = puxar(h, hs);
    const suave = lch(0.95, 0.04, matiz);
    return [ateTodos(0.55, 0.14, matiz, [superficieSuave, suave], 4.6, -1), suave];
  };
  const texto = neutra ? chaves[nome] : lch(0.18, 0.012, h);
  return {
    chave: nome, modo: 'claro',
    fundo, superficie, superficieSuave, texto,
    textoSuave: neutra ? '#55555c' : ateTodos(0.5, 0.012, h, [superficieSuave, fundo], 4.6, -1),
    borda: neutra ? '#ececf0' : lch(0.9, 0.01, h),
    trilho: neutra ? '#e2e2e7' : lch(0.91, 0.012, h),
    desligado: neutra ? '#c9c9d1' : ateTodos(0.6, 0.015, h, [fundo, superficie], 3, -1),
    bordaControle: ateTodos(0.6, 0.015, h, [fundo, superficie], 3, -1),
    marca: neutra ? chaves[nome] : ateTodos(l0, c0, h, [fundo, superficie, superficieSuave], 4.6, -1),
    sobreMarca: '#ffffff',
    marcaClara: neutra ? fundo : lch(0.965, 0.02, h),
    marcaSuave, sobreMarcaSuave,
    marcaForte: neutra ? chaves[nome] : ateTodos(Math.min(l0, 0.4) - 0.04, c0, h, ['#ffffff', marcaSuave], 7, -1),
    destaque: lch(0.8, 0.16, matizDoDestaque(h)),
    sobreDestaque: texto,
    ...coresDeStatus(status),
    tintas: tintas(h, (m) => {
      const f = lch(0.95, 0.035, m);
      return { fundo: f, texto: ateContraste(0.4, 0.07, m, f, 7) };
    }),
    foco: '#1b5fd1',
  };
}
