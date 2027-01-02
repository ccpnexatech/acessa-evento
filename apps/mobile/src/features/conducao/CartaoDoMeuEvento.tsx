/** O ingresso do evento e, embaixo, quantas pessoas vão, quantas ainda cabem e a barra que enche. */
import { View } from 'react-native';
import { arteDoEvento, ARTES, Bilhete, Texto, Tocavel } from '@acessa-evento/ui';
import { bilheteDoEvento, fraseDoEvento } from '../../shared/evento/bilhete';
import { frasesDo, parteCheia } from './modelo';
import type { MeuEvento } from './modelo';

export function CartaoDoMeuEvento({ evento, hoje, onAbrir }: { readonly evento: MeuEvento; readonly hoje: string; readonly onAbrir: () => void }) {
  const [pessoas, cabem] = frasesDo(evento, hoje);
  const parte = parteCheia(evento);
  const bilhete = bilheteDoEvento({ ...evento, local: evento.semLugar ? '' : evento.local }, hoje);
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={`${evento.semDia ? evento.nome : fraseDoEvento(evento)}. ${[pessoas, cabem].filter(Boolean).join('. ')}`} accessibilityHint="Abre o painel do evento" onPress={onAbrir}>
      <View className="gap-[10px]" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Bilhete {...bilhete} {...(evento.semDia ? { canhoto: '', detalhe: '' } : {})} />
        <View className="flex-row flex-wrap items-baseline justify-between gap-2 px-1.5">
          <Texto variante="subtitulo">{pessoas}</Texto>
          {cabem ? <Texto variante="legenda" tom="suave">{cabem}</Texto> : null}
        </View>
        {parte ? <View className="mx-1.5 h-2 overflow-hidden rounded-pilula bg-borda"><View className="h-2 rounded-pilula" style={{ width: `${parte}%`, backgroundColor: ARTES[arteDoEvento(evento.arte, evento.tipo)].canhoto }} /></View> : null}
      </View>
    </Tocavel>
  );
}
