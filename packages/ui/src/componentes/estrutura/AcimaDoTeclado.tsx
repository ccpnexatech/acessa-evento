/**
 * O que está dentro fica sempre acima do teclado, também o que está preso no fim da tela.
 * No iPhone o teclado cobre a tela sem encolhê-la, e o espaço que o React Native reserva
 * não vale para peça presa (`absolute`). Por isso há uma caixa a mais aqui dentro.
 */
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

export function AcimaDoTeclado({ fundo, children }: { readonly fundo: string; readonly children: ReactNode }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: fundo }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View testID="acima-do-teclado" style={{ flex: 1 }}>{children}</View>
    </KeyboardAvoidingView>
  );
}
