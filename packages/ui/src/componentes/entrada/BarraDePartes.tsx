/** Em que parte a pessoa está: uma barrinha por parte, cheia até onde ela chegou. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';

export function BarraDePartes({ parte, total }: { readonly parte: number; readonly total: number }) {
  const { cartela } = useTema();
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`Parte ${parte} de ${total}`} style={[estilos.barra, { backgroundColor: cartela.superficie }]}>
      {Array.from({ length: total }, (_, indice) => <View key={indice} style={[estilos.pedaco, { backgroundColor: indice < parte ? cartela.texto : cartela.desligado }]} />)}
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 12 },
  pedaco: { flex: 1, height: 5, borderRadius: 3 },
});
