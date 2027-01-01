/**
 * Linha fina entre itens de uma lista.
 */
import { View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';

export function Divisor() {
  const { cartela } = useTema();
  return <View style={{ height: 1, backgroundColor: cartela.borda }} />;
}
