/**
 * Lista e detalhe lado a lado em janela larga (ADR 0045). Na faixa compacta
 * (celular, dobrável fechado) mostra só a lista, e quem usa navega para o
 * detalhe como sempre. Nas faixas média e expandida (dobrável aberto, tablet),
 * as duas colunas têm a mesma largura: a divisória cai sobre a dobra, e nada
 * tocável fica em cima dela.
 */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { useFaixa } from '../../tema/faixa.ts';

export function Duas({ lista, detalhe }: { readonly lista: ReactNode; readonly detalhe: ReactNode }) {
  const { cartela, modo } = useTema();
  const faixa = useFaixa();
  if (faixa === 'compacta') return <View style={estilos.coluna} testID="duas-lista">{lista}</View>;
  const divisoria = modo === 'alto-contraste' ? { width: 2, backgroundColor: cartela.texto } : { width: StyleSheet.hairlineWidth, backgroundColor: cartela.borda };
  return (
    <View style={estilos.linha}>
      <View style={estilos.coluna} testID="duas-lista">{lista}</View>
      <View style={divisoria} />
      <View style={estilos.coluna} testID="duas-detalhe">{detalhe}</View>
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { flex: 1, flexDirection: 'row' },
  coluna: { flex: 1 },
});
