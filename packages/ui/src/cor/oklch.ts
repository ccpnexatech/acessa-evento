/**
 * Conversões sRGB ⇄ OKLab ⇄ OKLCH e contraste WCAG, sem dependências.
 * OKLCH é perceptual: mudar só a luminosidade (L) mantém o "jeito" da cor,
 * por isso o gerador ajusta L para chegar no contraste em vez de inventar cor.
 */
export interface Lch {
  readonly l: number;
  readonly c: number;
  readonly h: number;
}

const paraLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const paraSrgb = (c: number): number => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function hexParaRgb(hex: string): [number, number, number] {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m?.[1]) throw new Error(`Cor inválida: ${hex}`);
  const n = Number.parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function rgbParaHex([r, g, b]: readonly [number, number, number]): string {
  const canal = (x: number): string => Math.max(0, Math.min(255, Math.round(x * 255))).toString(16).padStart(2, '0');
  return `#${canal(r)}${canal(g)}${canal(b)}`;
}

function rgbParaOklab(rgb: readonly [number, number, number]): [number, number, number] {
  const [r, g, b] = rgb.map(paraLinear) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabParaRgb(L: number, a: number, b: number): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    paraSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    paraSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    paraSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

export function hexParaLch(hex: string): Lch {
  const [l, a, b] = rgbParaOklab(hexParaRgb(hex));
  return { l, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 };
}

/** Cor OKLCH em hex. Fora do gamut sRGB, reduz o croma até caber (mantém L e matiz). */
export function lch(l: number, c: number, h: number): string {
  const rad = (h * Math.PI) / 180;
  for (let croma = c; croma > 0; croma -= 0.002) {
    const rgb = oklabParaRgb(l, croma * Math.cos(rad), croma * Math.sin(rad));
    if (rgb.every((x) => x >= -1e-4 && x <= 1 + 1e-4)) return rgbParaHex(rgb);
  }
  return rgbParaHex(oklabParaRgb(l, 0, 0));
}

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
