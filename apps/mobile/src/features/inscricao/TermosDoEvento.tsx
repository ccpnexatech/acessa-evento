/** Palavras-chave do evento, para quem procura por um assunto. */
import { View } from 'react-native';
import { Icone, Texto } from '@acessa-evento/ui';

export function TermosDoEvento({ termos }: { readonly termos: readonly string[] }) {
  if (!termos.length) return null;
  return (
    <View className="flex-row items-center gap-2">
      <Icone nome="termo" tamanho={16} />
      <View className="flex-1"><Texto variante="legenda" tom="suave">{termos.join(' · ')}</Texto></View>
    </View>
  );
}
