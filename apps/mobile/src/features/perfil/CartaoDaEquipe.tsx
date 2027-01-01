/** "Você é da equipe": leva quem trabalha num evento direto para o trabalho dele. */
import { View } from 'react-native';
import { Icone, Texto, Tocavel, useTema } from '@acessa-evento/ui';

export function CartaoDaEquipe({ texto, onAbrir }: { readonly texto: string; readonly onAbrir: () => void }) {
  const { cartela } = useTema();
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={`Você é da equipe. ${texto}`} vibracao="leve" onPress={onAbrir}>
      <View className="min-h-[78px] flex-row items-center gap-[14px] rounded-bloco bg-marca pl-[15px] pr-[18px]">
        <View className="h-12 w-12 items-center justify-center rounded-pilula bg-laranja"><Icone nome="leitor" tamanho={24} cor="white" /></View>
        <View className="flex-1 gap-0.5 py-3">
          <Texto variante="subtitulo" tom="sobreMarca">Você é da equipe</Texto>
          <Texto variante="legenda" tom="sobreMarca">{texto}</Texto>
        </View>
        <Icone nome="seguir" tamanho={18} traco={2} cor={cartela.sobreMarca} />
      </View>
    </Tocavel>
  );
}
