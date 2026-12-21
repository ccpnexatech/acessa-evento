/** Passo 3: acessibilidade e tipos de evento que a vitrine mostra primeiro. */
import { View } from 'react-native';
import { Chip, Paragrafo, Secao } from '@acessa-evento/ui';
import { MolduraDoPasso } from './MolduraDoPasso';
import type { PropsPasso } from './MolduraDoPasso';
import { alternarNaLista } from './modelo';
import type { Interesses } from '../../shared/vitrine/interesses';
import { FILTROS_RECURSO, TIPOS_EVENTO } from '../../shared/vitrine/vocabulario';

export function EtapaInteresses({ interesses, onMudar, ...props }: PropsPasso & { readonly interesses: Interesses; readonly onMudar: (novos: Interesses) => void }) {
  return (
    <MolduraDoPasso {...props} titulo="O que te interessa">
      <Paragrafo secundario>Escolha quantos quiser. A vitrine mostra esses eventos primeiro, em "Para você". Fica só neste celular.</Paragrafo>
      <Secao titulo="Acessibilidade que você usa">
        <View className="flex-row flex-wrap gap-2">
          {FILTROS_RECURSO.map((filtro) => (
            <Chip key={filtro.valor} rotulo={filtro.rotulo} icone={filtro.icone} ligado={interesses.recursos.includes(filtro.valor)}
              onMudar={(ligado) => onMudar({ ...interesses, recursos: alternarNaLista(interesses.recursos, filtro.valor, ligado) })} />
          ))}
        </View>
      </Secao>
      <Secao titulo="Tipos de evento">
        <View className="flex-row flex-wrap gap-2">
          {TIPOS_EVENTO.map((tipo) => (
            <Chip key={tipo.valor} rotulo={tipo.rotulo} icone={tipo.icone} ligado={interesses.tipos.includes(tipo.valor)}
              onMudar={(ligado) => onMudar({ ...interesses, tipos: alternarNaLista(interesses.tipos, tipo.valor, ligado) })} />
          ))}
        </View>
      </Secao>
    </MolduraDoPasso>
  );
}
