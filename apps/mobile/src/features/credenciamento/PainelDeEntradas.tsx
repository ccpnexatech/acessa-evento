/** O número grande do portão, como no design: quantas pessoas já entraram, de quantas inscritas. */
import { View } from 'react-native';
import { Texto } from '@acessa-evento/ui';

interface Props {
  readonly entraram: number;
  readonly inscritos: number;
  readonly portao: string;
}

export function PainelDeEntradas({ entraram, inscritos, portao }: Props) {
  const rotulo = `${entraram} de ${inscritos} ${inscritos === 1 ? 'pessoa já entrou' : 'pessoas já entraram'}. Você está no ${portao || 'portão sem nome'}.`;
  return (
    <View accessible accessibilityLabel={rotulo} className="gap-1 rounded-cartao bg-superficie p-5 shadow-cartao">
      <Texto variante="rotulo" tom="suave">{portao ? `Você está no ${portao}` : 'Dê um nome ao portão'}</Texto>
      <View className="flex-row items-baseline gap-2">
        <Texto variante="tituloGrande">{String(entraram)}</Texto>
        <Texto variante="corpoForte" tom="suave">{`de ${inscritos} já entraram`}</Texto>
      </View>
    </View>
  );
}
