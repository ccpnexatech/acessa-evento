/** Faixa que some: o conteúdo passa por baixo do topo e do rodapé sem bater numa linha dura. É só desenho. */
import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useTema } from '../../tema/contexto.ts';

export function Esmaecer({ lado, altura, cheio = 0.72 }: { readonly lado: 'topo' | 'base'; readonly altura: number; readonly cheio?: number }) {
  const { cartela } = useTema();
  const id = `esmaecer${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const base = lado === 'base';
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[estilos.faixa, base ? { bottom: 0 } : { top: 0 }, { height: altura }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={cartela.fundo} stopOpacity={base ? 0 : 1} />
            <Stop offset={base ? cheio : 1 - cheio * 0.4} stopColor={cartela.fundo} stopOpacity={base ? 1 : 0.96} />
            <Stop offset="1" stopColor={cartela.fundo} stopOpacity={base ? 1 : 0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const estilos = StyleSheet.create({ faixa: { position: 'absolute', left: 0, right: 0 } });
