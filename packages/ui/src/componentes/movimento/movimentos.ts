/** Os movimentos do protótipo, com o mesmo tempo e a mesma curva (ADR 0060). Cada um diz de onde a peça sai; ela sempre termina no lugar. */
import { steps } from 'react-native-reanimated';
import { CURVAS } from './curvas.ts';

const de = (deslocamento: object[], opacidade = true) => ({ from: { ...(opacidade ? { opacity: 0 } : {}), transform: deslocamento }, to: { ...(opacidade ? { opacity: 1 } : {}), transform: deslocamento.map(zerar) } });
const zerar = (parte: object): object => Object.fromEntries(Object.entries(parte).map(([nome, valor]) => [nome, nome.startsWith('scale') ? 1 : String(valor).endsWith('%') ? '0%' : String(valor).endsWith('deg') ? '0deg' : 0]));
const uma = (quadros: object, duracao: number, curva: (typeof CURVAS)[keyof typeof CURVAS] | ReturnType<typeof steps> | 'ease' | 'ease-out') => ({ animationName: quadros, animationDuration: `${duracao}ms`, animationTimingFunction: curva, animationFillMode: 'backwards' as const });

const caindo = (lado: number) => ({
  ...uma({ '0%': { opacity: 1, transform: [{ translateX: 0 }, { translateY: 0 }] }, '25%': { opacity: 1, transform: [{ translateX: lado }, { translateY: -46 }] }, '100%': { opacity: 1, transform: [{ translateX: lado * 3 }, { translateY: 760 }] } }, 1300, CURVAS.cai),
  animationDelay: '260ms', animationFillMode: 'none' as const,
});

export const MOVIMENTOS = {
  /** Uma parte nova da tela sobe e aparece. */
  sobe: uma(de([{ translateY: 40 }]), 480, CURVAS.sobe),
  entra: uma(de([{ translateY: 14 }]), 420, CURVAS.assenta),
  /** O painel branco por baixo da capa do evento. */
  painel: uma(de([{ translateY: 90 }], false), 620, CURVAS.sobe),
  /** A capa do evento chega um pouco maior e se ajeita. */
  capa: uma(de([{ scale: 1.12 }], false), 760, CURVAS.sobe),
  /** Cada ingresso da lista, um depois do outro. */
  chega: uma(de([{ translateY: 26 }, { scale: 0.97 }]), 440, CURVAS.lista),
  brota: uma(de([{ translateY: -14 }]), 380, CURVAS.brota),
  folha: uma(de([{ translateY: '100%' }], false), 420, CURVAS.sobe),
  veu: uma({ from: { opacity: 0 }, to: { opacity: 1 } }, 320, 'ease'),
  fura: uma(de([{ scale: 0 }], false), 220, CURVAS.fura),
  /** O papel que sai dos furos do ingresso e cai. */
  caiParaEsquerda: caindo(-14),
  caiParaDireita: caindo(12),
  /** Uma pessoa senta na plateia. */
  senta: uma(de([{ translateY: 60 }]), 520, CURVAS.senta),
  /** Trocar de momento, de dia ou de aba. */
  troca: uma(de([{ translateY: 16 }]), 380, CURVAS.desce),
  /** Uma página inteira vem da direita. */
  pagina: uma(de([{ translateX: '100%' }], false), 360, CURVAS.desce),
  /** Quadrado colorido do Perfil e da Ajuda. */
  quadrado: uma(de([{ translateY: 24 }, { scale: 0.7 }]), 620, CURVAS.senta),
  /** O texto se escreve sozinho, letra por letra. */
  digita: { ...uma({ from: { maxWidth: 0 }, to: { maxWidth: 260 } }, 700, steps(20)), animationDelay: '120ms' },
  /** A bolinha amassa quando chega. */
  pula: { ...uma({ from: { transform: [{ scaleX: 0.7 }, { scaleY: 1.25 }] }, '45%': { transform: [{ scaleX: 1.3 }, { scaleY: 0.72 }] }, '70%': { transform: [{ scaleX: 0.92 }, { scaleY: 1.1 }] }, to: { transform: [{ scaleX: 1 }, { scaleY: 1 }] } }, 420, 'ease-out'), animationDelay: '480ms', animationFillMode: 'none' as const },
  /** No cartão "Veja como funciona", a bolinha leva a linha de cima para baixo, sem parar. */
  leva: { ...uma({ '0%': { transform: [{ translateY: 0 }] }, '18%': { transform: [{ translateY: 0 }] }, '45%': { transform: [{ translateY: 68 }] }, '78%': { transform: [{ translateY: 68 }] }, '100%': { transform: [{ translateY: 0 }] } }, 2800, CURVAS.leva), animationIterationCount: 'infinite' as const },
  pisca: { ...uma({ '0%': { opacity: 0 }, '40%': { opacity: 0 }, '48%': { opacity: 1 }, '86%': { opacity: 1 }, '96%': { opacity: 0 }, '100%': { opacity: 0 } }, 2800, 'ease'), animationIterationCount: 'infinite' as const },
  nova: uma(de([{ translateY: 14 }, { scale: 0.96 }]), 300, CURVAS.desce),
  bate: uma({ from: { transform: [{ scale: 0.4 }] }, '60%': { transform: [{ scale: 1.16 }] }, to: { transform: [{ scale: 1 }] } }, 420, CURVAS.desce),
} as const;
export type Movimento = keyof typeof MOVIMENTOS;
