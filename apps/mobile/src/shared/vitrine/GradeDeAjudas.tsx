/** Os seis quadrados do que ajuda a pessoa: entram um depois do outro e, ao tocar, o desenho gira e ganha um certo. */
import { View } from 'react-native';
import { Anima, CartaoDeAjuda } from '@acessa-evento/ui';
import type { Interesses } from './interesses';
import { AJUDAS } from './vocabulario';

const ENTRE_UM_E_OUTRO = 55;

export function GradeDeAjudas({ interesses, aoMudar }: { readonly interesses: Interesses; readonly aoMudar: (interesses: Interesses) => void }) {
  const { recursos } = interesses;
  return (
    <View className="flex-row flex-wrap gap-3">
      {AJUDAS.map(({ valor, rotulo }, posicao) => (
        <View key={valor} className="min-w-[44%] flex-1 basis-[44%]">
          <Anima jeito="quadrado" espera={posicao * ENTRE_UM_E_OUTRO}>
            <CartaoDeAjuda ajuda={valor} rotulo={rotulo} ligado={recursos.includes(valor)} onMudar={(ligado) => aoMudar({ ...interesses, recursos: ligado ? [...recursos, valor] : recursos.filter((outro) => outro !== valor) })} />
          </Anima>
        </View>
      ))}
    </View>
  );
}
