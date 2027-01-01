/** Os cartões que giram atrás do ingresso na chegada: sete folhas quase transparentes, cada uma maior e mais virada. É só desenho. */
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { useTema } from '../../tema/contexto.ts';

const FOLHAS = Array.from({ length: 7 }, (_, indice) => ({ giro: `${-69 + indice * 9}deg`, escala: 2.78 - indice * 0.27, espera: 330 - indice * 55 }));

export function Tunel({ claro }: { readonly claro: boolean }) {
  const { reduzirMovimento } = useTema();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {FOLHAS.map(({ giro, escala, espera }) => (
        <Animated.View key={giro} entering={reduzirMovimento ? undefined : ZoomIn.delay(espera).duration(900)} style={estilos.centro}>
          <View style={[estilos.folha, { backgroundColor: claro ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.055)', transform: [{ rotate: giro }, { scale: escala }] }]} />
        </Animated.View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  centro: { position: 'absolute', left: 0, right: 0, top: 106, alignItems: 'center' },
  folha: { width: 284, height: 418, borderRadius: 30 },
});
