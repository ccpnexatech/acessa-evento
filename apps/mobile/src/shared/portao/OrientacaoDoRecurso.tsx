/** O que a pessoa precisa e onde fica, para a equipe orientar logo na entrada. */
import { View } from 'react-native';
import { Texto } from '@acessa-evento/ui';
import { ORIENTACAO_RECURSO } from './rotulos';

export function OrientacaoDoRecurso({ recurso }: { readonly recurso: string }) {
  const orientacao = ORIENTACAO_RECURSO[recurso];
  if (!orientacao) return null;
  return (
    <View accessible className="gap-2 rounded-cartao border-2 border-marca bg-marca-clara p-4">
      <Texto variante="subtitulo" tom="forte">{orientacao.precisa}</Texto>
      <Texto variante="corpoGrande">{orientacao.onde}</Texto>
    </View>
  );
}
