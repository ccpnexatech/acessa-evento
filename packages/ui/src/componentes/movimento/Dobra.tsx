/** Um pedaço que abre e fecha empurrando o que vem depois. Fechado, não existe para o toque nem para o leitor de tela. */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Transita } from './Transita.tsx';

export function Dobra({ aberta, children }: { readonly aberta: boolean; readonly children: ReactNode }) {
  const [altura, setAltura] = useState<number | null>(null);
  // Só monta o conteúdo na primeira vez que abre: uma lista longa não paga por cartões que ninguém abriu.
  const [jaAbriu, setJaAbriu] = useState(aberta);
  if (aberta && !jaAbriu) setJaAbriu(true);
  return (
    <Transita muda={['height']} duracao={420} curva="dobra" pointerEvents={aberta ? 'auto' : 'none'} accessibilityElementsHidden={!aberta} importantForAccessibility={aberta ? 'auto' : 'no-hide-descendants'} aria-hidden={!aberta}
      style={{ overflow: 'hidden', height: aberta ? altura ?? 0 : 0 }}>
      {jaAbriu ? <View onLayout={({ nativeEvent }) => setAltura(nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, top: 0 }}>{children}</View> : null}
    </Transita>
  );
}
