/** O que começa na mesma hora: o horário, quantas ao mesmo tempo e os cartões lado a lado. */
import { ScrollView, View } from 'react-native';
import { Anima, Texto } from '@acessa-evento/ui';
import { CartaoDaAtividade } from './CartaoDaAtividade';
import type { Horario } from './daVez';

export interface AcoesDaProgramacao {
  readonly fuso: string;
  readonly favoritas: ReadonlySet<string>;
  readonly selecionada?: string | undefined;
  readonly onAbrir: (atividadeId: string) => void;
  readonly onFavoritar: (atividadeId: string) => void;
}

export function FileiraDoHorario({ horario, acoes }: { readonly horario: Horario; readonly acoes: AcoesDaProgramacao }) {
  const { titulo, correndo, atividades } = horario;
  const juntas = atividades.length > 1 ? `${atividades.length} ao mesmo tempo` : null;
  return (
    <Anima jeito="chegaNaPagina" className="mt-2 gap-[14px]">
      <View accessible accessibilityRole="header" accessibilityLabel={[titulo, juntas].filter(Boolean).join(', ')} className="flex-row items-baseline justify-between px-1">
        <Texto variante="titulo">{titulo}</Texto>
        {juntas ? <Texto variante="legenda" tom="suave">{juntas}</Texto> : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5">
        <View className="flex-row gap-3 px-5 pb-6">
          {atividades.map((atividade) => (
            <CartaoDaAtividade key={atividade.id} atividade={atividade} fuso={acoes.fuso} correndo={correndo} favorita={acoes.favoritas.has(atividade.id)} selecionada={acoes.selecionada === atividade.id}
              aoAbrir={() => acoes.onAbrir(atividade.id)} aoFavoritar={() => acoes.onFavoritar(atividade.id)} />
          ))}
        </View>
      </ScrollView>
    </Anima>
  );
}
