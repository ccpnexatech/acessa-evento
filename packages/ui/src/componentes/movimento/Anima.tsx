/** Um pedaço da tela que entra com um movimento do protótipo. Quem pediu menos movimento vê parado, já no lugar. */
import type { ReactNode } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTema } from '../../tema/contexto.ts';
import { MOVIMENTOS } from './movimentos.ts';
import type { Movimento } from './movimentos.ts';

interface Props extends Omit<ViewProps, 'style'> {
  readonly jeito: Movimento;
  /** Milésimos antes de começar: numa lista, cada item espera um pouco mais. */
  readonly espera?: number;
  readonly style?: StyleProp<ViewStyle>;
  readonly children?: ReactNode;
}

export function Anima({ jeito, espera = 0, style, children, ...resto }: Props) {
  const { reduzirMovimento } = useTema();
  const movimento = reduzirMovimento ? null : { ...MOVIMENTOS[jeito], ...(espera ? { animationDelay: `${espera}ms` } : {}) };
  return <Animated.View {...resto} style={[style, movimento as ViewStyle | null]}>{children}</Animated.View>;
}
