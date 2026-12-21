/** Um mês da lista: título com a contagem numa pílula e os cartões bem separados, entrando um a um. */
import { View } from 'react-native';
import { EntradaNaLista, Texto, Titulo } from '@acessa-evento/ui';
import type { GrupoDoMes as Grupo } from './agrupamentoPorMes';
import { CartaoEvento } from './CartaoEvento';

interface Props {
  readonly grupo: Grupo;
  readonly hoje: string;
  readonly selecionado?: string;
  readonly aoAbrir: (slug: string) => void;
}

const contagem = (total: number) => (total === 1 ? '1 evento' : `${total} eventos`);

export function GrupoDoMes({ grupo, hoje, selecionado, aoAbrir }: Props) {
  return (
    <View className="gap-4" accessibilityRole="list" accessibilityLabel={`${grupo.titulo}, ${contagem(grupo.eventos.length)}`}>
      <View className="flex-row items-baseline justify-between">
        <Titulo nivel="secao">{grupo.titulo}</Titulo>
        <View className="h-8 min-w-8 items-center justify-center rounded-pilula bg-superficie px-3 shadow-suave" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Texto variante="rotulo">{String(grupo.eventos.length)}</Texto>
        </View>
      </View>
      {grupo.eventos.map((evento, indice) => (
        <EntradaNaLista key={evento.id} indice={indice}>
          <CartaoEvento evento={evento} hoje={hoje} selecionado={selecionado === evento.slug} onAbrir={() => aoAbrir(evento.slug)} />
        </EntradaNaLista>
      ))}
    </View>
  );
}
