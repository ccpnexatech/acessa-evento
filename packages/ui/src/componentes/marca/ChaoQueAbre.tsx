/** O vinho que se abre a partir do sorriso até cobrir o fim da página, na abertura. */
import Animated, { interpolate, useAnimatedProps } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, G, Rect } from 'react-native-svg';
import { POENTE } from '../../marca.ts';

const CirculoAnimado = Animated.createAnimatedComponent(Circle);
const DENTRO = 420;

interface Props {
  readonly tempo: SharedValue<number>;
  readonly largura: number;
  readonly altura: number;
  readonly centro: number;
  readonly escala: number;
  /** Até onde o vinho vai, nas medidas do quadro. */
  readonly alcance: number;
}

export function ChaoQueAbre({ tempo, largura, altura, centro, escala, alcance }: Props) {
  const anel = useAnimatedProps(() => {
    const fora = interpolate(tempo.value, [0, 0.7, 0.88, 1], [DENTRO, DENTRO, alcance, alcance]);
    return { r: ((DENTRO + fora) / 2) * escala, strokeWidth: (fora - DENTRO) * escala };
  });
  return (
    <Svg width={largura} height={altura} style={{ position: 'absolute', left: 0, top: 0 }}>
      <Defs><ClipPath id="embaixo"><Rect x={0} y={420 * escala} width={largura} height={altura} /></ClipPath></Defs>
      <G clipPath="url(#embaixo)"><CirculoAnimado animatedProps={anel} cx={largura / 2} cy={centro - 6 * escala} fill="none" stroke={POENTE.vinho} /></G>
    </Svg>
  );
}
