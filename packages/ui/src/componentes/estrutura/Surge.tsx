/** Um pedaço da tela que entra com movimento: aparece, desce, sobe do fim ou vira como um cartão. Quem pediu menos movimento vê parado. */
import type { ReactNode } from 'react';
import Animated, { Easing, FlipInYLeft } from 'react-native-reanimated';
import { Anima } from '../movimento/Anima.tsx';
import { useTema } from '../../tema/contexto.ts';

const VIRA = FlipInYLeft.duration(680).easing(Easing.bezier(0.35, 0.9, 0.3, 1));
const JEITOS = { aparece: 'troca', desce: 'brota', sobe: 'folha' } as const;

export function Surge({ jeito, children }: { readonly jeito: keyof typeof JEITOS | 'vira'; readonly children: ReactNode }) {
  const { reduzirMovimento } = useTema();
  if (jeito !== 'vira') return <Anima jeito={JEITOS[jeito]}>{children}</Anima>;
  return <Animated.View entering={reduzirMovimento ? undefined : VIRA}>{children}</Animated.View>;
}
