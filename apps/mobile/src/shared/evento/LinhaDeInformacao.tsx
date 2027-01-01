/** Uma informação num bloco branco: o nome, uma frase curta embaixo e o ícone num círculo à direita (ADR 0058). Com `onPress`, vira botão. */
import { View } from 'react-native';
import { Icone, Texto, Tocavel } from '@acessa-evento/ui';
import type { NomeIcone } from '@acessa-evento/ui';

interface Props {
  readonly titulo: string;
  readonly texto?: string | null | undefined;
  readonly icone?: NomeIcone;
  readonly dica?: string;
  readonly onPress?: () => void;
}

export function LinhaDeInformacao({ titulo, texto, icone, dica, onPress }: Props) {
  const nome = [titulo, texto].filter(Boolean).join(', ');
  const conteudo = (
    <View className="flex-row items-center gap-[14px] py-[15px] pl-5 pr-4">
      <View className="flex-1 gap-0.5">
        <Texto variante="rotulo">{titulo}</Texto>
        {texto ? <Texto variante="legenda" tom="suave">{texto}</Texto> : null}
      </View>
      {icone ? <View className="h-10 w-10 items-center justify-center rounded-pilula bg-marca-suave"><Icone nome={icone} tamanho={21} /></View> : null}
    </View>
  );
  if (!onPress) return <View accessible accessibilityLabel={nome}>{conteudo}</View>;
  return <Tocavel accessibilityRole="button" accessibilityLabel={nome} {...(dica ? { accessibilityHint: dica } : {})} onPress={onPress}>{conteudo}</Tocavel>;
}
