/** O texto que fica embaixo de um desenho: uma faixa clara acompanha a altura dele, para dar leitura em qualquer tela e com qualquer letra. */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Esmaecer } from '../estrutura/Esmaecer.tsx';

/** O desenho some nesta altura, antes de o texto começar. */
const ACIMA = 84;

export function TextoSobreACena({ children }: { readonly children: ReactNode }) {
  const [altura, setAltura] = useState(0);
  return (
    <View onLayout={({ nativeEvent }) => setAltura(nativeEvent.layout.height)}>
      {altura ? <Esmaecer lado="base" altura={altura + ACIMA} cheio={ACIMA / (altura + ACIMA)} /> : null}
      {children}
    </View>
  );
}
