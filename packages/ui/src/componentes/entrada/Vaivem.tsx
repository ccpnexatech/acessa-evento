/** O desenho que anda devagar atrás do texto: sobe e desce (`corre`) ou balança preso no alto (`balanca`). Com menos movimento, fica parado. */
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTema } from '../../tema/contexto.ts';

interface Props {
  readonly de: number;
  readonly ate: number;
  readonly tempo: number;
  readonly jeito: 'corre' | 'balanca';
  readonly style?: ViewStyle;
  readonly children: ReactNode;
}

export function Vaivem({ de, ate, tempo, jeito, style, children }: Props) {
  const { reduzirMovimento } = useTema();
  const lugar = useSharedValue(de);
  useEffect(() => {
    lugar.value = reduzirMovimento ? de : withRepeat(withTiming(ate, { duration: tempo, easing: jeito === 'corre' ? Easing.linear : Easing.inOut(Easing.quad) }), -1, true);
  }, [lugar, reduzirMovimento, de, ate, tempo, jeito]);
  const andar = useAnimatedStyle(() => ({ transform: jeito === 'corre' ? [{ translateY: lugar.value }] : [{ rotate: `${lugar.value}deg` }] }));
  return <Animated.View style={[style, andar]}>{children}</Animated.View>;
}
