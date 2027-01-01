/** A ação que flutua no fim da página do evento, sobre uma faixa que some. */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Esmaecer } from '../estrutura/Esmaecer.tsx';
import { useMargensSeguras } from '../estrutura/MargensSeguras.tsx';

export function FimDaPagina({ children }: { readonly children: ReactNode }) {
  const margens = useMargensSeguras();
  return (
    <View pointerEvents="box-none" style={estilos.fim}>
      <Esmaecer lado="base" altura={margens.bottom + 120} />
      <View style={{ paddingHorizontal: 20, paddingBottom: Math.max(margens.bottom, 16) + 10 }}>{children}</View>
    </View>
  );
}

const estilos = StyleSheet.create({ fim: { position: 'absolute', left: 0, right: 0, bottom: 0 } });
