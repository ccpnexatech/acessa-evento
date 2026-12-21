/**
 * Linha fina entre itens de uma lista.
 */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/ProvedorKit.tsx';

export function Divisor() {
  const { cartela } = useTema();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: cartela.borda }} />;
}
