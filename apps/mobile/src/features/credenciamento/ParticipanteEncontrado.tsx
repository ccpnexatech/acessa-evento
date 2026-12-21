/** Um participante da busca pelo nome, dizendo se já entrou e quando. */
import { View } from 'react-native';
import { Texto, Tocavel } from '@acessa-evento/ui';
import type { Participante } from './modelo';

interface Props {
  readonly participante: Participante;
  readonly jaEntrou: string | null;
  readonly aoEscolher: () => void;
}

export function ParticipanteEncontrado({ participante, jaEntrou, aoEscolher }: Props) {
  const detalhe = jaEntrou ? `${participante.tipo} · já entrou ${jaEntrou}` : participante.tipo;
  return (
    <View className="rounded-cartao bg-superficie shadow-suave">
      <Tocavel accessibilityRole="button" accessibilityLabel={`${participante.nome}, ${participante.tipo}${jaEntrou ? `, já entrou ${jaEntrou}` : ''}`} onPress={aoEscolher}>
        <View className="gap-1 p-4">
          <Texto variante="titulo">{participante.nome}</Texto>
          <Texto variante="corpoGrande" tom="suave">{detalhe}</Texto>
        </View>
      </Tocavel>
    </View>
  );
}
