/** O toldo listrado do balcão de ajuda: é por ele que se reconhece quem é da equipe. Só desenho. */
import { StyleSheet, View } from 'react-native';
import { SOCORRO } from './cores.ts';

export function Toldo({ listras, altura }: { readonly listras: number; readonly altura: number }) {
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[estilos.toldo, { height: altura }]}>
      {Array.from({ length: listras }, (_, listra) => <View key={listra} style={[estilos.listra, { borderBottomLeftRadius: altura, borderBottomRightRadius: altura, backgroundColor: listra % 2 ? SOCORRO.creme : SOCORRO.listra }]} />)}
    </View>
  );
}

const estilos = StyleSheet.create({ toldo: { flexDirection: 'row', width: '100%' }, listra: { flex: 1 } });
