/** O título da página e, embaixo, o aviso do jeito que aparece no celular de quem vai. */
import { View } from 'react-native';
import { arteDoEvento, ARTES, SimboloDoPicote, Texto } from '@acessa-evento/ui';
import type { EventoCuidado } from './modelo';

interface Props { readonly evento: EventoCuidado; readonly titulo: string; readonly assunto: string; readonly corpo: string }

export function AvisoComoChega({ evento, titulo, assunto, corpo }: Props) {
  return (
    <View className="gap-4 px-4 pb-[26px]">
      <View className="px-2"><Texto variante="manchete" accessibilityRole="header" style={{ color: ARTES[arteDoEvento(evento.arte, evento.tipo)].texto }}>{titulo}</Texto></View>
      <View accessible accessibilityLabel={`Como chega no celular: ${assunto}. ${corpo}`} className="flex-row gap-3 rounded-bloco bg-superficie p-[14px]">
        <SimboloDoPicote tamanho={42} />
        <View className="flex-1 gap-1">
          <Texto variante="subtitulo">{assunto}</Texto>
          <Texto variante="legenda" tom="suave">{corpo}</Texto>
          <Texto variante="legenda" tom="suave">{evento.nome}</Texto>
        </View>
      </View>
    </View>
  );
}
