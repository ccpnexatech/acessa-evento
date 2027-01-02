/** "Mais ajustes": fechado até a pessoa precisar. */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Anima, Icone, Texto, Tocavel } from '@acessa-evento/ui';

export function MaisAjustes({ children }: { readonly children: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  return (
    <View>
      <Tocavel firme accessibilityRole="button" accessibilityLabel="Mais ajustes" accessibilityState={{ expanded: aberto }} onPress={() => setAberto(!aberto)}>
        <View className="h-14 flex-row items-center justify-between px-[18px]"><Texto variante="corpoForte">Mais ajustes</Texto><Icone nome={aberto ? 'recolher' : 'abrir'} tamanho={18} traco={2.2} /></View>
      </Tocavel>
      {aberto ? <Anima jeito="entra">{children}</Anima> : null}
    </View>
  );
}
