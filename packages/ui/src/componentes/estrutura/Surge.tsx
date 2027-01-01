/** Um pedaço da tela que entra com movimento: aparece, desce, sobe do fim ou vira como um cartão. Quem pediu menos movimento vê parado. */
import type { ReactNode } from 'react';
import Animated, { FadeIn, FadeInUp, SlideInDown, FlipInYLeft } from 'react-native-reanimated';
import { useTema } from '../../tema/contexto.ts';

const ENTRADAS = { aparece: FadeIn.duration(220), desce: FadeInUp.duration(260), sobe: SlideInDown.duration(320), vira: FlipInYLeft.duration(520) } as const;

export function Surge({ jeito, children }: { readonly jeito: keyof typeof ENTRADAS; readonly children: ReactNode }) {
  const { reduzirMovimento } = useTema();
  return <Animated.View entering={reduzirMovimento ? undefined : ENTRADAS[jeito]}>{children}</Animated.View>;
}
