/** Um pedaço da tela que entra com um movimento do protótipo. Quem pediu menos movimento vê parado, já no lugar. */
import type { ReactNode } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';
import { PecaAnimada } from './PecaAnimada.ts';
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
  return <PecaAnimada {...resto} style={[style, movimento as ViewStyle | null]}>{children}</PecaAnimada>;
}
