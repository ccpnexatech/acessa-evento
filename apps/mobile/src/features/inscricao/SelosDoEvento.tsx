/** Só o que muda a decisão de ir: o que está acontecendo, já acabou, lotou ou mudou de dia. */
import { View } from 'react-native';
import { Selo } from '@acessa-evento/ui';
import { avisoDaSituacao } from '../../shared/evento/bilhete';
import { situacao } from './modelo';
import type { ResumoEvento } from './modelo';

export function SelosDoEvento({ evento, hoje }: { readonly evento: ResumoEvento; readonly hoje: string }) {
  const momento = situacao(evento, hoje);
  const mudanca = avisoDaSituacao(evento.situacao);
  const lotou = momento !== 'encerrado' && evento.esgotado === true;
  if (momento === 'futuro' && !mudanca && !lotou) return null;
  return (
    <View className="flex-row flex-wrap gap-2 px-1">
      {momento === 'agora' ? <Selo rotulo="Acontecendo agora" tom="vivo" icone="hora" /> : null}
      {momento === 'encerrado' ? <Selo rotulo="Já foi" tom="neutro" /> : null}
      {lotou ? <Selo rotulo="Lotou" tom="aviso" /> : null}
      {mudanca ? <Selo rotulo={mudanca} tom="aviso" icone="agenda" /> : null}
    </View>
  );
}
