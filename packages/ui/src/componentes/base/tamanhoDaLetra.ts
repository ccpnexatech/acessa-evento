/** Contas da letra: aumentar tamanho e linha juntos e não deixar uma palavra comprida de título partir no meio. */
import { Platform, StyleSheet } from 'react-native';
import type { StyleProp, TextStyle } from 'react-native';
import { tipos } from '../../tipos.ts';
import type { Variante } from '../../tipos.ts';

const DE_TITULO: readonly Variante[] = ['cartaz', 'manchete', 'display', 'tituloGrande'];
/** Largura média de uma letra, em relação ao tamanho, e o que as margens da tela ocupam. */
const LETRA = 0.57;
const MARGENS = 52;

/** A letra escolhida no app aumenta tamanho e linha juntos, por cima do tamanho do aparelho. */
export function aumentar(estilos: StyleProp<TextStyle>, escala: number): TextStyle {
  const { fontSize, lineHeight } = StyleSheet.flatten(estilos) ?? {};
  return { ...(fontSize ? { fontSize: fontSize * escala } : {}), ...(typeof lineHeight === 'number' ? { lineHeight: lineHeight * escala } : {}) };
}

/** Em tela estreita ou com letra muito grande, o título encolhe só o bastante para a maior palavra caber inteira na linha. */
export function escalaQueCabe(texto: unknown, variante: Variante, estilos: StyleProp<TextStyle>, escala: number, tela: { readonly width: number; readonly fontScale: number }): number {
  if (typeof texto !== 'string' || !DE_TITULO.includes(variante)) return escala;
  const maior = Math.max(1, ...texto.split(/\s+/).map((palavra) => palavra.length));
  const ocupa = maior * LETRA * (StyleSheet.flatten(estilos)?.fontSize ?? 0) * escala * tela.fontScale;
  return escala * Math.min(1, (tela.width - MARGENS) / ocupa);
}

/** O Android corta o que passa da linha, e nos títulos de linha justa o rabinho do "ç" some. O respiro cabe a letra sem mudar o lugar de nada. */
export function respiroDaLetra(variante: Variante, aparelho: string = Platform.OS) {
  const { tamanho, linha } = tipos[variante];
  if (aparelho !== 'android' || linha > tamanho * 1.2) return null;
  const respiro = Math.ceil(tamanho * 0.14);
  return { paddingBottom: respiro, marginBottom: -respiro };
}
