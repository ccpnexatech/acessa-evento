/**
 * Escala de tipo do kit: Plus Jakarta Sans, com contraste de peso (títulos
 * fortes, corpo leve). Tamanhos em pt; a fonte do sistema escala por cima,
 * até 2×, sem cortar texto (as telas quebram linha, nunca reticências).
 */
import type { TextStyle } from 'react-native';

export const familias = {
  '400': 'PlusJakartaSans_400Regular',
  '500': 'PlusJakartaSans_500Medium',
  '600': 'PlusJakartaSans_600SemiBold',
  '700': 'PlusJakartaSans_700Bold',
  '800': 'PlusJakartaSans_800ExtraBold',
} as const;
export type Peso = keyof typeof familias;

interface Estilo {
  readonly tamanho: number;
  readonly linha: number;
  readonly peso: Peso;
  readonly espacamento?: number;
}

export const tipos = {
  display: { tamanho: 32, linha: 38, peso: '800', espacamento: -0.5 },
  tituloGrande: { tamanho: 26, linha: 32, peso: '700', espacamento: -0.3 },
  titulo: { tamanho: 20, linha: 26, peso: '700' },
  subtitulo: { tamanho: 18, linha: 24, peso: '600' },
  corpoGrande: { tamanho: 18, linha: 28, peso: '400' },
  corpo: { tamanho: 16, linha: 24, peso: '400' },
  corpoForte: { tamanho: 16, linha: 24, peso: '600' },
  rotulo: { tamanho: 14, linha: 20, peso: '600', espacamento: 0.1 },
  legenda: { tamanho: 14, linha: 20, peso: '400' },
} as const satisfies Record<string, Estilo>;
export type Variante = keyof typeof tipos;

/** Estilo de texto da variante. Sem a fonte carregada, usa a do sistema com o mesmo peso. */
export function estiloDeTipo(variante: Variante, fontes: boolean, peso?: Peso): TextStyle {
  const t: Estilo = tipos[variante];
  const p = peso ?? t.peso;
  return {
    fontSize: t.tamanho,
    lineHeight: t.linha,
    ...(t.espacamento ? { letterSpacing: t.espacamento } : {}),
    ...(fontes ? { fontFamily: familias[p] } : { fontWeight: p }),
  };
}
