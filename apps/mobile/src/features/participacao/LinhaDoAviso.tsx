/** Um aviso: a miniatura do evento, o que mudou e há quanto tempo. O novo fica em negrito e é dito como "Novo" pelo leitor de tela. */
import { View } from 'react-native';
import { Miniatura, Texto, Tocavel } from '@acessa-evento/ui';
import { haQuantoTempo } from '../../shared/evento/haQuantoTempo';
import type { AvisoMeu } from '../../shared/participacao/api';

export function LinhaDoAviso({ aviso, onAbrir }: { readonly aviso: AvisoMeu; readonly onAbrir: () => void }) {
  const chegada = haQuantoTempo(aviso.publicadoEm, Date.now());
  const rotulo = [aviso.lido ? '' : 'Novo', aviso.titulo, aviso.corpo, aviso.evento.nome, chegada].filter(Boolean).join('. ');
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={rotulo} accessibilityHint="Abre o evento" onPress={onAbrir}>
      <View className="flex-row gap-[14px] py-[14px] pl-[14px] pr-4">
        <Miniatura arte={aviso.evento.arte} tipo={aviso.evento.tipo} />
        <View className="flex-1 gap-0.5">
          <View className="flex-row items-baseline justify-between gap-3">
            <View className="shrink"><Texto variante={aviso.lido ? 'corpoForte' : 'subtitulo'}>{aviso.titulo}</Texto></View>
            <Texto variante="legenda" tom="suave">{chegada}</Texto>
          </View>
          <Texto variante="legenda" tom="suave">{aviso.corpo}</Texto>
          <Texto variante="legenda" tom="suave">{aviso.evento.nome}</Texto>
        </View>
      </View>
    </Tocavel>
  );
}
