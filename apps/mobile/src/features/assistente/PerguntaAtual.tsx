/** A pergunta em letras grandes, lida junto com a posição ("Pergunta 1 de 3"). */
import { View } from 'react-native';
import { Texto } from '@acessa-evento/ui';

export function PerguntaAtual({ rotulo, texto }: { readonly rotulo?: string; readonly texto: string }) {
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={rotulo ? `${rotulo}. ${texto}` : texto} className="gap-1 px-1">
      {rotulo ? <Texto variante="legenda" tom="suave">{rotulo}</Texto> : null}
      <Texto variante="tituloGrande">{texto}</Texto>
    </View>
  );
}
