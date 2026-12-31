/** Um aviso: título, recado inteiro, de qual evento e quando. "Novo" é escrito, não só um ponto colorido. */
import { View } from 'react-native';
import { Selo, Texto, Tocavel } from '@acessa-evento/ui';
import { quando } from '../../shared/formato';
import type { AvisoMeu } from '../../shared/participacao/api';

export function LinhaDoAviso({ aviso, onAbrir }: { readonly aviso: AvisoMeu; readonly onAbrir: () => void }) {
  const chegada = quando(aviso.publicadoEm, Date.now());
  const rotulo = [aviso.lido ? '' : 'Novo', aviso.titulo, aviso.corpo, aviso.evento.nome, chegada].filter(Boolean).join('. ');
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={rotulo} accessibilityHint="Abre o evento" onPress={onAbrir}>
      <View className="gap-1 px-2 py-3">
        <View className="flex-row flex-wrap items-center gap-2">
          <Texto variante="corpoForte">{aviso.titulo}</Texto>
          {aviso.lido ? null : <Selo rotulo="Novo" tom="vivo" />}
        </View>
        <Texto>{aviso.corpo}</Texto>
        <Texto variante="legenda" tom="suave">{`${aviso.evento.nome}, ${chegada}`}</Texto>
      </View>
    </Tocavel>
  );
}
