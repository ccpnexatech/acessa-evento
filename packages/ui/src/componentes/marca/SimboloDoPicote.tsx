/** O ícone do Picote num quadrado arredondado, como no celular: o sol sobre o sorriso furado, no vinho da marca. */
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { POENTE } from '../../marca.ts';
import { SORRISO } from './sorriso.ts';

export function SimboloDoPicote({ tamanho = 42 }: { readonly tamanho?: number }) {
  const desenho = tamanho * 0.66;
  return (
    <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: tamanho, height: tamanho, borderRadius: tamanho * 0.28, alignItems: 'center', justifyContent: 'center', backgroundColor: POENTE.vinho }}>
      <Svg width={desenho} height={desenho} viewBox="0 0 896 780"><Path fill={POENTE.claro} d={SORRISO} /><Circle cx={448} cy={176} r={172} fill={POENTE.sol} /></Svg>
    </View>
  );
}
