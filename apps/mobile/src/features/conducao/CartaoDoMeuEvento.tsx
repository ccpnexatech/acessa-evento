/** O ingresso do evento e, embaixo, quantas pessoas vão e quantas ainda cabem. */
import { View } from 'react-native';
import { arteDoEvento, ARTES, Bilhete, Texto, Tocavel } from '@acessa-evento/ui';
import { bilheteDoEvento, fraseDoEvento } from '../../shared/evento/bilhete';
import { BarraDeVagas } from './BarraDeVagas';
import { momentoDo, NOME_DO_MOMENTO, quantasCabem, quantasPessoas } from './modelo';
import type { MeuEvento } from './modelo';

export function CartaoDoMeuEvento({ evento, hoje, onAbrir }: { readonly evento: MeuEvento; readonly hoje: string; readonly onAbrir: () => void }) {
  const { confirmados = 0, vagas = 0 } = evento;
  const momento = momentoDo(evento, hoje);
  const desenho = { ...evento, local: momento === 'aberto' ? '' : NOME_DO_MOMENTO[momento] };
  const pessoas = quantasPessoas(confirmados);
  const cabem = vagas ? quantasCabem(confirmados, vagas) : 'Falta dizer as vagas';
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={`${fraseDoEvento({ ...evento, local: NOME_DO_MOMENTO[momento] })}. ${pessoas}. ${cabem}`} accessibilityHint="Abre o painel do evento" onPress={onAbrir}>
      <View className="gap-2" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Bilhete {...bilheteDoEvento(desenho, hoje)} />
        <View className="flex-row flex-wrap items-baseline justify-between gap-2 px-1">
          <Texto variante="corpoForte">{pessoas}</Texto>
          <Texto variante="legenda" tom="suave">{cabem}</Texto>
        </View>
        <BarraDeVagas confirmados={confirmados} vagas={vagas} cor={ARTES[arteDoEvento(evento.arte, evento.tipo)].canhoto} />
      </View>
    </Tocavel>
  );
}
