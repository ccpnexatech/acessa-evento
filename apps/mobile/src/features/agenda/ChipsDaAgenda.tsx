/** Linha de filtros que rola de lado: favoritas e os recursos de acessibilidade. */
import { ScrollView, View } from 'react-native';
import { Chip } from '@acessa-evento/ui';
import { RECURSOS_FILTRAVEIS } from './filtros';
import { NOME_RECURSO } from './modelo';
import { ICONE_DO_RECURSO } from './SelosDeRecurso';
import type { FiltrosDaAgenda } from './useFiltrosDaAgenda';

export function ChipsDaAgenda({ filtros }: { readonly filtros: FiltrosDaAgenda }) {
  return (
    <View className="-mx-4">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel="Filtros">
        <View className="flex-row gap-2 px-4">
          <Chip rotulo="Favoritas" icone="favorito" ligado={filtros.filtro.soFavoritas} onMudar={filtros.soFavoritas} />
          {RECURSOS_FILTRAVEIS.map((recurso) => (
            <Chip key={recurso} rotulo={NOME_RECURSO[recurso]} icone={ICONE_DO_RECURSO[recurso]} ligado={filtros.filtro.recursos.includes(recurso)} onMudar={() => filtros.alternar(recurso)} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
