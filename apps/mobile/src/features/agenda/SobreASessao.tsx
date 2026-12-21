/** O "Sobre" da sessão, só quando a organização escreveu um resumo. */
import { View } from 'react-native';
import { Texto, Titulo } from '@acessa-evento/ui';

export function SobreASessao({ resumo }: { readonly resumo?: string | null }) {
  if (!resumo) return null;
  return (
    <View className="gap-2">
      <Titulo nivel="secao">Sobre</Titulo>
      <Texto variante="corpoGrande">{resumo}</Texto>
    </View>
  );
}
