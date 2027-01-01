/** Só na primeira vez: o que ajuda a pessoa a participar. Fica neste celular e serve para achar eventos e preencher a inscrição. */
import { View } from 'react-native';
import { BarraDePartes, Botao, CartaoDeAjuda, Tela } from '@acessa-evento/ui';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { SEM_INTERESSES } from '../../shared/vitrine/interesses';
import { useInteresses } from '../../shared/vitrine/useInteresses';
import { FILTROS_RECURSO } from '../../shared/vitrine/vocabulario';

export function EtapaAjuda({ cofre, onPronto }: { readonly cofre: Cofre; readonly onPronto: () => void }) {
  const { interesses = SEM_INTERESSES, mudar } = useInteresses(cofre);
  const { recursos } = interesses;
  return (
    <Tela titulo="O que ajuda você a participar?" texto="Toque em quantos quiser. Dá para mudar depois." rodape={<Botao rotulo={recursos.length ? 'Continuar' : 'Não preciso de nada'} onPress={onPronto} />}>
      <BarraDePartes parte={2} total={2} />
      <View className="flex-row flex-wrap gap-3">
        {FILTROS_RECURSO.map(({ valor, curto }) => (
          <View key={valor} className="min-w-[44%] flex-1 basis-[44%]">
            <CartaoDeAjuda ajuda={valor} rotulo={curto} ligado={recursos.includes(valor)}
              onMudar={(ligado) => mudar({ ...interesses, recursos: ligado ? [...recursos, valor] : recursos.filter((recurso) => recurso !== valor) })} />
          </View>
        ))}
      </View>
    </Tela>
  );
}
