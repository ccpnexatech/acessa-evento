/** O que o cartão mostra quando abre: a descrição, o preço e a ação. */
import { View } from 'react-native';
import { Surge, Texto, Tocavel } from '@acessa-evento/ui';
import { precoDoCartao } from './cartaoDoEvento';
import type { ResumoEvento } from './modelo';

interface Props {
  readonly evento: ResumoEvento;
  readonly vai: boolean;
  readonly onAbrir: () => void;
  readonly onVerIngresso: () => void;
}

export function ResumoDoCartao({ evento, vai, onAbrir, onVerIngresso }: Props) {
  const acao = vai ? 'Ver ingresso' : 'Ver evento';
  return (
    <Surge jeito="desce">
      <View className="gap-[18px] px-5 pb-5 pt-[18px]">
        {evento.descricao ? <Texto>{evento.descricao}</Texto> : null}
        <View className="flex-row items-center justify-between gap-3">
          <Texto variante="subtitulo">{precoDoCartao(evento, vai)}</Texto>
          <Tocavel accessibilityRole="button" accessibilityLabel={acao} vibracao="leve" onPress={vai ? onVerIngresso : onAbrir}>
            <View className="h-12 justify-center rounded-pilula bg-marca px-[22px]"><Texto variante="rotulo" peso="600" tom="sobreMarca">{acao}</Texto></View>
          </Tocavel>
        </View>
      </View>
    </Surge>
  );
}
