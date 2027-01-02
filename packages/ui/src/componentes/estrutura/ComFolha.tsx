/** Uma tela com uma folha por cima: enquanto a folha está aberta, o leitor de tela e o teclado não entram no que ficou atrás. */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

export function ComFolha({ children, folha }: { readonly children: ReactNode; readonly folha: ReactNode }) {
  const aberta = Boolean(folha);
  return (
    <View style={estilos.tudo}>
      <View style={estilos.tudo} accessibilityElementsHidden={aberta} importantForAccessibility={aberta ? 'no-hide-descendants' : 'auto'}>{children}</View>
      {folha}
    </View>
  );
}

const estilos = StyleSheet.create({ tudo: { flex: 1 } });
