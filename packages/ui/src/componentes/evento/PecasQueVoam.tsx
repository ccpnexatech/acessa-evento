/** As peças de papel que saem de trás do ingresso e voam para fora da tela. Somem sozinhas; com menos movimento, nem aparecem. */
import { StyleSheet, View } from 'react-native';
import type { ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useTema } from '../../tema/contexto.ts';
import { CURVAS } from '../movimento/curvas.ts';
import { uma } from '../movimento/quadros.ts';

const FORMAS = {
  arco: 'M8 72A64 64 0 0 1 72 8V38A34 34 0 0 0 38 72z',
  bola: 'M40 8a32 32 0 1 1 0 64a32 32 0 0 1 0-64z',
  barra: 'M22 24H58a16 16 0 0 1 0 32H22a16 16 0 0 1 0-32z',
  porta: 'M8 74V40a32 32 0 0 1 64 0V74z',
  curva: 'M8 8H38A34 34 0 0 0 72 42V72A64 64 0 0 1 8 8z',
} as const;

const voo = (forma: keyof typeof FORMAS, cor: string, lado: number, altura: number, giro: number, espera: number) => ({
  forma, cor, espera,
  movimento: {
    ...uma({
      '0%': { opacity: 0, transform: [{ translateX: 0 }, { translateY: 0 }, { rotate: '0deg' }, { scale: 0.1 }] },
      '12%': { opacity: 1 }, '70%': { opacity: 1 },
      '100%': { opacity: 0, transform: [{ translateX: lado }, { translateY: altura }, { rotate: `${giro}deg` }, { scale: 1.25 }] },
    }, 1250, CURVAS.voa),
    animationDelay: `${espera}ms`,
  } as ViewStyle,
});

const VOOS = [
  voo('arco', '#ffcf4d', -150, -300, 150, 560), voo('bola', '#ff9a94', 150, -250, -180, 600), voo('barra', '#1c0d3a', -165, -60, 210, 640), voo('porta', '#ffffff', 168, 40, -240, 580),
  voo('curva', '#5b1f66', -140, 210, 270, 620), voo('arco', '#ffcf4d', 140, 250, -300, 660), voo('bola', '#ff9a94', 10, -350, 330, 590), voo('barra', '#1c0d3a', -172, 96, -360, 630),
];

export function PecasQueVoam() {
  const { reduzirMovimento } = useTema();
  if (reduzirMovimento) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, estilos.centro]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {VOOS.map(({ forma, cor, espera, movimento }) => <Animated.View key={espera} style={[estilos.peca, movimento]}><Svg width={96} height={96} viewBox="0 0 80 80"><Path d={FORMAS[forma]} fill={cor} /></Svg></Animated.View>)}
    </View>
  );
}

const estilos = StyleSheet.create({ centro: { alignItems: 'center' }, peca: { position: 'absolute', top: 270, opacity: 0 } });
