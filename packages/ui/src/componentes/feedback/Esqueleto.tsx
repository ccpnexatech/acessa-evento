/**
 * Lugar de um conteúdo que ainda está chegando (board "Movimento"): pisca
 * devagar, num ciclo de 1,2 s. Com "reduzir movimento" ligado, fica parado.
 * É só desenho: o leitor de tela ouve o aviso de carregamento da tela.
 */
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTema } from '../../tema/ProvedorKit.tsx';

const MEIO_CICLO_MS = 600;

/** `className` define o tamanho e a forma, por exemplo "h-24 w-full rounded-cartao". */
export function Esqueleto({ className }: { readonly className: string }) {
  const { reduzirMovimento } = useTema();
  const opacidade = useSharedValue(1);
  useEffect(() => {
    if (reduzirMovimento) return undefined;
    opacidade.value = withRepeat(withTiming(0.45, { duration: MEIO_CICLO_MS }), -1, true);
    return () => cancelAnimation(opacidade);
  }, [opacidade, reduzirMovimento]);
  const estiloDaOpacidade = useAnimatedStyle(() => ({ opacity: opacidade.value }));
  return (
    <Animated.View style={estiloDaOpacidade} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID="esqueleto">
      <View className={`bg-superficie-suave ${className}`} />
    </Animated.View>
  );
}
