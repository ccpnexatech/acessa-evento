/**
 * O que está dentro fica sempre acima do teclado, também o que está preso no fim da tela.
 * O teclado cobre a tela sem encolhê-la, no iPhone e no Android (que agora desenha de ponta a
 * ponta), e o espaço que o React Native reserva não vale para peça presa (`absolute`).
 * Por isso há uma caixa a mais aqui dentro.
 */
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, View } from 'react-native';

export function AcimaDoTeclado({ fundo, children }: { readonly fundo: string; readonly children: ReactNode }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: fundo }} behavior="padding">
      <View testID="acima-do-teclado" style={{ flex: 1 }}>{children}</View>
    </KeyboardAvoidingView>
  );
}
