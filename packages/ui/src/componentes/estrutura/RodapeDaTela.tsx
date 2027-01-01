/** Ação principal presa no fim da tela, sobre uma faixa que some; soma a margem da barra de gestos (D3) e avisa a altura, para o conteúdo não ficar escondido. */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ViewStyle } from 'react-native';
import { Esmaecer } from './Esmaecer.tsx';
import { useMargensSeguras } from './MargensSeguras.tsx';

interface Props {
  readonly coluna: ViewStyle;
  readonly altura: number;
  readonly aoMedir: (altura: number) => void;
  readonly children: ReactNode;
}

export function RodapeDaTela({ coluna, altura, aoMedir, children }: Props) {
  const margens = useMargensSeguras();
  return (
    <View pointerEvents="box-none" style={estilos.rodape}>
      <Esmaecer lado="base" altura={altura + 46} />
      <View onLayout={(evento) => aoMedir(Math.round(evento.nativeEvent.layout.height))} style={[estilos.coluna, coluna, { paddingBottom: Math.max(margens.bottom, 12) + 4, paddingLeft: margens.left + 20, paddingRight: margens.right + 20 }]}>{children}</View>
    </View>
  );
}

const estilos = StyleSheet.create({
  rodape: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  coluna: { gap: 4, width: '100%', alignSelf: 'center' },
});
