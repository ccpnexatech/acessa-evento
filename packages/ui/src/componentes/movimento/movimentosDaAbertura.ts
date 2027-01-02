/** A abertura do app: o símbolo nasce pequeno no meio e cresce até virar a página. */
import { CURVAS } from './curvas.ts';
import { de, uma } from './quadros.ts';

const SORRISO_PEQUENO = { transform: [{ translateX: 358 }, { translateY: 78.8 }, { scale: 0.2 }] };
const sol = (descida: number, escala: number) => ({ transform: [{ translateY: descida }, { scale: escala }] });

export const DA_ABERTURA = {
  /** O sorriso furado: espera o sol chegar e cresce até ser o chão. */
  sorrisoCresce: uma({ '0%': SORRISO_PEQUENO, '38%': SORRISO_PEQUENO, '100%': { transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }] } }, 1700, CURVAS.zoom),
  solCresce: uma({ '0%': sol(47, 0), '16%': sol(20, 0.26), '24%': sol(47, 0.226), '38%': sol(47, 0.226), '100%': sol(0, 1) }, 1700, CURVAS.zoom),
  /** O nome, os furinhos e os botões, quando a página já está pronta. */
  depoisDaAbertura: { ...uma(de([{ translateY: 14 }]), 520, CURVAS.assenta), animationDelay: '1450ms' },
} as const;
