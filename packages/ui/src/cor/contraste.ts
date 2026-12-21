/** Contraste WCAG 2.2 entre cores e a busca da luminosidade que chega num contraste pedido. */
import { hexParaRgb, lch, paraLinear } from './oklch.ts';

function luminancia(hex: string): number {
  const [r, g, b] = hexParaRgb(hex).map(paraLinear) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contraste WCAG 2.2 entre duas cores #rrggbb (1 a 21). */
export function contraste(a: string, b: string): number {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

/**
 * Anda na luminosidade (para baixo: direcao -1; para cima: +1) até a cor
 * passar o contraste pedido contra o fundo. Mantém croma e matiz.
 */
export function ateContraste(l: number, c: number, h: number, fundo: string, alvo: number, direcao: 1 | -1 = -1): string {
  let cor = lch(l, c, h);
  for (let i = 0, luz = l; i < 200 && contraste(cor, fundo) < alvo; i++) {
    luz = Math.max(0, Math.min(1, luz + direcao * 0.005));
    cor = lch(luz, c, h);
  }
  return cor;
}
