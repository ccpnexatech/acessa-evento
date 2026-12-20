/**
 * Linha fina entre itens de uma lista.
 */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/ProvedorKit.tsx';

export function Divisor() {
  const { cartela: c } = useTema();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.borda }} />;
}
