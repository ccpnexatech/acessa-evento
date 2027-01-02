/**
 * Escala de tipo do kit: Geist, nas medidas do quadro aprovado (ADR 0058). Tamanhos em pt; a fonte do sistema escala por cima,
 * até 2×, sem cortar texto (as telas quebram linha, nunca reticências).
 */
import type { TextStyle } from 'react-native';

export const familias = {
  '400': 'Geist_400Regular',
  '500': 'Geist_500Medium',
  '600': 'Geist_600SemiBold',
  '700': 'Geist_700Bold',
  '800': 'Geist_800ExtraBold',
} as const;
export type Peso = keyof typeof familias;

interface Estilo {
  readonly tamanho: number;
  readonly linha: number;
  readonly peso: Peso;
  readonly espacamento?: number;
}

export const tipos = {
  cartaz: { tamanho: 44, linha: 47, peso: '700', espacamento: -2 },
  manchete: { tamanho: 40, linha: 50, peso: '700', espacamento: -1.8 },
  display: { tamanho: 32, linha: 36, peso: '700', espacamento: -1.1 },
  tituloGrande: { tamanho: 30, linha: 34, peso: '700', espacamento: -0.9 },
  destaque: { tamanho: 26, linha: 29, peso: '700', espacamento: -0.4 },
  chamada: { tamanho: 24, linha: 29, peso: '600', espacamento: -0.4 },
  tituloMedio: { tamanho: 22, linha: 27, peso: '600', espacamento: -0.4 },
  titulo: { tamanho: 20, linha: 26, peso: '600', espacamento: -0.4 },
  tituloCurto: { tamanho: 19, linha: 23, peso: '600' },
  subtitulo: { tamanho: 17, linha: 23, peso: '600' },
  campo: { tamanho: 19, linha: 25, peso: '400' },
  corpoGrande: { tamanho: 17, linha: 24, peso: '400' },
  corpo: { tamanho: 16, linha: 23, peso: '400' },
  corpoForte: { tamanho: 17, linha: 22, peso: '500' },
  rotulo: { tamanho: 16, linha: 21, peso: '500' },
  legenda: { tamanho: 15, linha: 20, peso: '400' },
} as const satisfies Record<string, Estilo>;
export type Variante = keyof typeof tipos;

/** Estilo de texto da variante. Sem a fonte carregada, usa a do sistema com o mesmo peso. */
export function estiloDeTipo(variante: Variante, fontes: boolean, peso?: Peso): TextStyle {
  const estilo: Estilo = tipos[variante];
  const pesoFinal = peso ?? estilo.peso;
  return {
    fontSize: estilo.tamanho,
    lineHeight: estilo.linha,
    ...(estilo.espacamento ? { letterSpacing: estilo.espacamento } : {}),
    ...(fontes ? { fontFamily: familias[pesoFinal] } : { fontWeight: pesoFinal }),
  };
}
