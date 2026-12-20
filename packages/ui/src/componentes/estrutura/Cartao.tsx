/**
 * Cartão sobre o fundo. No alto contraste ganha borda, para não sumir.
 */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { espaco, raio } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';

export function Cartao({ children, destaque = false, style, testID }: { readonly children: ReactNode; readonly destaque?: boolean; readonly style?: StyleProp<ViewStyle>; readonly testID?: string }) {
  const { cartela, modo } = useTema();
  const borda = modo === 'alto-contraste' ? { borderWidth: 2, borderColor: cartela.texto } : destaque ? { borderWidth: 2, borderColor: cartela.marca } : { borderWidth: StyleSheet.hairlineWidth, borderColor: cartela.borda };
  return <View {...(testID ? { testID } : {})} style={[estilos.cartao, { backgroundColor: cartela.superficie }, borda, style]}>{children}</View>;
}

const estilos = StyleSheet.create({
  cartao: { borderRadius: raio.lg, padding: espaco['4'], gap: espaco['3'] },
});
