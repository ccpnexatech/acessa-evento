/** As duas meias-luas que se abrem no cartão, entre a arte e o resumo, quando ele se desdobra. */
import { View } from 'react-native';
import { Transita } from '@acessa-evento/ui';

const ALTURA_DA_ARTE = 164;

export function CortesDoCartao({ abertos }: { readonly abertos: boolean }) {
  const corte = (lado: 'left' | 'right') => <Transita muda={['transform']} duracao={300} curva="dobra" className="absolute h-[22px] w-[22px] rounded-pilula bg-fundo" style={{ top: ALTURA_DA_ARTE - 11, [lado]: -11, transform: [{ scale: abertos ? 1 : 0 }] }} />;
  return <View pointerEvents="none" className="absolute inset-0 overflow-hidden rounded-cartao" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{corte('left')}{corte('right')}</View>;
}
