/** Quando e onde, num bloco só, logo abaixo da arte. */
import { View } from 'react-native';
import { Bloco } from '@acessa-evento/ui';
import { periodo } from '../../shared/formato';
import { Dado } from './Dado';
import type { DetalheEvento } from './modelo';
import { NOME_TIPO_EVENTO } from './modelo';

export function ResumoDoEvento({ evento }: { readonly evento: DetalheEvento }) {
  return (
    <Bloco>
      <View className="px-2 py-3"><Dado icone="agenda">{periodo(evento.inicio, evento.fim)}</Dado></View>
      <View className="px-2 py-3"><Dado icone="local">{evento.local}</Dado></View>
      {evento.tipo ? <View className="px-2 py-3"><Dado icone="termo">{NOME_TIPO_EVENTO[evento.tipo]}</Dado></View> : null}
    </Bloco>
  );
}
