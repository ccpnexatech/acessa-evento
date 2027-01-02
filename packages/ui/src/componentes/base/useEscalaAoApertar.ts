/** Ao apertar, a peça encolhe para 95% e volta com um pulinho, como no protótipo (ADR 0060); com "reduzir movimento" ligado, fica parada. */
import { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

const APERTA = { duration: 260, easing: Easing.bezier(0.2, 1.4, 0.4, 1) } as const;
const ESCALA_APERTADO = 0.95;

export function useEscalaAoApertar(parado: boolean) {
  const escala = useSharedValue(1);
  const estiloDaEscala = useAnimatedStyle(() => ({ transform: [{ scale: escala.value }] }));
  const mudar = (valor: number) => {
    if (!parado) escala.value = withTiming(valor, APERTA);
  };
  return { estiloDaEscala, apertar: () => mudar(ESCALA_APERTADO), soltar: () => mudar(1) };
}
