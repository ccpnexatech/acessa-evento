/**
 * Regras puras do tema. O modo segue o claro/escuro do sistema; o alto
 * contraste vem da escolha da pessoa ou, se ela deixar "Como o sistema", do
 * ajuste de contraste do aparelho, e vence a marca do evento (ADR 0011 e 0039).
 */
import type { Tema } from '@acessa-evento/tokens';
import type { CoresLegadas } from '../cor/legado.ts';

export type PreferenciaContraste = 'sistema' | 'ligado' | 'desligado';
export const PREFERENCIAS: readonly PreferenciaContraste[] = ['sistema', 'ligado', 'desligado'];

/** Tamanho da letra escolhido no app; soma com o do aparelho (ADR 0058). */
export type TamanhoDaLetra = 'normal' | 'grande' | 'muitoGrande';
export const ESCALA_DA_LETRA: Readonly<Record<TamanhoDaLetra, number>> = { normal: 1, grande: 1.2, muitoGrande: 1.45 };

export function resolverTema(esquema: 'light' | 'dark' | 'unspecified' | null | undefined, altoContraste: boolean): Tema {
  if (altoContraste) return 'alto-contraste';
  return esquema === 'dark' ? 'dark' : 'light';
}

export function contrasteAtivo(preferencia: PreferenciaContraste, sistema: boolean): boolean {
  return preferencia === 'sistema' ? sistema : preferencia === 'ligado';
}

/**
 * Contorno de cartão: quando o cartão e o fundo da tela têm a mesma cor
 * (alto contraste), o cartão ganha borda para não sumir.
 */
export function contornoCartao(cores: CoresLegadas): { borderWidth: number; borderColor: string } | null {
  return cores.surface100 === cores.surface000 ? { borderWidth: 2, borderColor: cores.borderHairline } : null;
}
