/** Os quatro cantos que mostram onde pôr o código. Enfeite: a tela já diz o que fazer. */
import { StyleSheet, View } from 'react-native';

const CANTOS = [
  { lado: { left: 0, top: 0 }, forma: { borderLeftWidth: 8, borderTopWidth: 8, borderTopLeftRadius: 42 } },
  { lado: { right: 0, top: 0 }, forma: { borderRightWidth: 8, borderTopWidth: 8, borderTopRightRadius: 42 } },
  { lado: { left: 0, bottom: 0 }, forma: { borderLeftWidth: 8, borderBottomWidth: 8, borderBottomLeftRadius: 42 } },
  { lado: { right: 0, bottom: 0 }, forma: { borderRightWidth: 8, borderBottomWidth: 8, borderBottomRightRadius: 42 } },
] as const;

export const Mira = () => (
  <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={estilos.fora}>
    <View style={estilos.mira}>{CANTOS.map(({ lado, forma }, canto) => <View key={canto} style={[estilos.canto, lado, forma]} />)}</View>
  </View>
);

const estilos = StyleSheet.create({
  fora: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 80, alignItems: 'center', justifyContent: 'center' },
  mira: { width: 270, height: 286 },
  canto: { position: 'absolute', width: 70, height: 72, borderColor: '#f06423' },
});
