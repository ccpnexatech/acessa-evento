/** Rodapé ancorado da tela, para a ação principal; soma a margem da barra de gestos (D3). */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ViewStyle } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { useMargensSeguras } from './MargensSeguras.tsx';

export function RodapeDaTela({ coluna, children }: { readonly coluna: ViewStyle; readonly children: ReactNode }) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  const lados = { paddingLeft: margens.left, paddingRight: margens.right };
  return (
    <View style={[estilos.rodape, lados, { paddingBottom: margens.bottom + espaco['4'], borderTopColor: cartela.borda, backgroundColor: cartela.fundo }]}>
      <View style={[estilos.coluna, coluna]}>{children}</View>
    </View>
  );
}

const estilos = StyleSheet.create({
  rodape: { paddingTop: espaco['3'], borderTopWidth: StyleSheet.hairlineWidth },
  coluna: { paddingHorizontal: espaco['4'], gap: espaco['2'], width: '100%', alignSelf: 'center' },
});
