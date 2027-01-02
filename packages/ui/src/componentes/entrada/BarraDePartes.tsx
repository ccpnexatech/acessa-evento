/** Em que parte a pessoa está: uma barrinha por parte, cheia até onde ela chegou. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Transita } from '../movimento/Transita.tsx';

export function BarraDePartes({ parte, total }: { readonly parte: number; readonly total: number }) {
  const { cartela } = useTema();
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`Parte ${parte} de ${total}`} style={[estilos.barra, { backgroundColor: cartela.superficie }]}>
      {Array.from({ length: total }, (_, indice) => (
        <View key={indice} style={[estilos.pedaco, { backgroundColor: cartela.desligado }]}>
          <Transita muda={['transform']} duracao={460} curva="dobra" style={[estilos.cheio, { backgroundColor: cartela.texto, transform: [{ translateX: indice < parte ? '0%' : '-101%' }] }]} />
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 12 },
  pedaco: { flex: 1, height: 5, borderRadius: 3, overflow: 'hidden' },
  cheio: { width: '100%', height: '100%', borderRadius: 3 },
});
