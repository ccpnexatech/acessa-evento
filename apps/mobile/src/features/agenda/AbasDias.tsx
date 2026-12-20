/** Os dias do evento em pílulas, como no design: o dia escolhido é cheio na cor da marca. */
import { View } from 'react-native';
import { Texto, Tocavel } from '@acessa-evento/ui';
import type { Dia } from './modelo';

interface Props {
  readonly dias: readonly Dia[];
  readonly ativo: string | null;
  readonly aoMudar: (id: string) => void;
}

export function AbasDias({ dias, ativo, aoMudar }: Props) {
  return (
    <View accessibilityRole="tablist" className="flex-row gap-2">
      {dias.map((dia) => {
        const escolhido = dia.id === ativo;
        return (
          <View key={dia.id} className="flex-1">
          <Tocavel
            accessibilityRole="tab"
            accessibilityState={{ selected: escolhido }}
            accessibilityLabel={dia.extenso}
            vibracao="selecao"
            onPress={() => aoMudar(dia.id)}
          >
            <View className={`min-h-12 flex-row items-center justify-center gap-1.5 rounded-pilula px-3 py-2 shadow-suave ${escolhido ? 'bg-marca' : 'bg-superficie'}`}>
              <Texto variante="rotulo" tom={escolhido ? 'sobreMarca' : 'suave'}>{dia.semana}</Texto>
              <Texto variante="corpoForte" tom={escolhido ? 'sobreMarca' : 'texto'}>{dia.data}</Texto>
            </View>
          </Tocavel>
          </View>
        );
      })}
    </View>
  );
}
