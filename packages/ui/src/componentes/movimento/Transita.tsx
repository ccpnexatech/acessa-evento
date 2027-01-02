/** Uma peça que muda de lugar, tamanho ou transparência acompanhando o estado, com a curva do protótipo. */
import type { ReactNode } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTema } from '../../tema/contexto.ts';
import { CURVAS } from './curvas.ts';
import type { Curva } from './curvas.ts';

interface Props extends Omit<ViewProps, 'style'> {
  /** O que muda: `transform`, `opacity`, `height`, `backgroundColor`... */
  readonly muda: readonly string[];
  readonly duracao: number;
  readonly curva: Curva;
  readonly style?: StyleProp<ViewStyle>;
  readonly children?: ReactNode;
}

export function Transita({ muda, duracao, curva, style, children, ...resto }: Props) {
  const { reduzirMovimento } = useTema();
  const transicao = reduzirMovimento ? null : { transitionProperty: muda, transitionDuration: `${duracao}ms`, transitionTimingFunction: CURVAS[curva] };
  return <Animated.View {...resto} style={[style, transicao as ViewStyle | null]}>{children}</Animated.View>;
}
