/** Como um movimento é escrito: de onde a peça sai, quanto dura e em que curva. */
import type { steps } from 'react-native-reanimated';
import type { CURVAS } from './curvas.ts';

const zerado = (nome: string, valor: unknown) => (nome.startsWith('scale') ? 1 : String(valor).endsWith('%') ? '0%' : String(valor).endsWith('deg') ? '0deg' : 0);
const zerar = (parte: object): object => Object.fromEntries(Object.entries(parte).map(([nome, valor]) => [nome, zerado(nome, valor)]));

/** Sai do deslocamento dado e termina no lugar; aparece junto, a não ser que `opacidade` seja falsa. */
export const de = (deslocamento: object[], opacidade = true) => ({
  from: { ...(opacidade ? { opacity: 0 } : {}), transform: deslocamento },
  to: { ...(opacidade ? { opacity: 1 } : {}), transform: deslocamento.map(zerar) },
});

type Curva = (typeof CURVAS)[keyof typeof CURVAS] | ReturnType<typeof steps> | 'ease' | 'ease-out' | 'linear';
export const uma = (quadros: object, duracao: number, curva: Curva) => ({ animationName: quadros, animationDuration: `${duracao}ms`, animationTimingFunction: curva, animationFillMode: 'backwards' as const });
