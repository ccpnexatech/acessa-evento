/**
 * Ao apertar, a peça encolhe para 97% com a mola firme do design (ADR 0049);
 * com "reduzir movimento" ligado, fica parada.
 */
import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const MOLA_FIRME = { stiffness: 300, damping: 24 } as const;
const ESCALA_APERTADO = 0.97;

export function useEscalaAoApertar(reduzirMovimento: boolean) {
  const escala = useSharedValue(1);
  const estiloDaEscala = useAnimatedStyle(() => ({ transform: [{ scale: escala.value }] }));
  const mudar = (valor: number) => {
    if (!reduzirMovimento) escala.value = withSpring(valor, MOLA_FIRME);
  };
  return { estiloDaEscala, apertar: () => mudar(ESCALA_APERTADO), soltar: () => mudar(1) };
}
