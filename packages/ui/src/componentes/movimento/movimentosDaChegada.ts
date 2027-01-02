/** A chegada do ingresso: ele vem girando do fundo e o texto fala depois. */
import { CURVAS } from './curvas.ts';
import { de, uma } from './quadros.ts';

const girando = (descida: number, escala: number, volta: number, tomba: number) => ({ transform: [{ perspective: 1300 }, { translateY: descida }, { scale: escala }, { rotateY: `${volta}deg` }, { rotateZ: `${tomba}deg` }] });

export const DA_CHEGADA = {
  ingressoVemGirando: uma({ '0%': girando(60, 0.12, -560, -40), '72%': girando(0, 1.07, 8, 0), '100%': girando(0, 1, 0, 0) }, 1250, CURVAS.surge),
  fala: { ...uma(de([{ translateY: 26 }]), 520, CURVAS.desce), animationDelay: '950ms' },
} as const;
