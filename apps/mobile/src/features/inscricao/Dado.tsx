/** Uma informação curta do evento com o ícone ao lado (quando, onde, preço). */
import { View } from 'react-native';
import { Icone, Texto, useTema } from '@acessa-evento/ui';
import type { NomeIcone } from '@acessa-evento/ui';

export function Dado({ icone, children }: { readonly icone: NomeIcone; readonly children: string }) {
  const { cartela } = useTema();
  return (
    <View className="flex-row items-center gap-2">
      <Icone nome={icone} tamanho={18} cor={cartela.textoSuave} />
      <View className="flex-1"><Texto tom="suave">{children}</Texto></View>
    </View>
  );
}
