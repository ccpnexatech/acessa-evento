/** Uma opção da pergunta como botão grande; a escolhida fica marcada ao voltar. */
import { View } from 'react-native';
import { Texto, Tocavel } from '@acessa-evento/ui';

export function BotaoOpcao({ rotulo, selecionada, onPress }: { readonly rotulo: string; readonly selecionada: boolean; readonly onPress: () => void }) {
  return (
    <View className={`rounded-2xl border-2 ${selecionada ? 'border-marca bg-marca-clara' : 'border-borda-controle bg-fundo'}`}>
      <Tocavel accessibilityRole="button" accessibilityLabel={rotulo} accessibilityState={{ selected: selecionada }} onPress={onPress}>
        <View className="min-h-[56px] flex-row items-center justify-between gap-2 p-4">
          <View className="shrink"><Texto variante="subtitulo">{selecionada ? `✓ ${rotulo}` : rotulo}</Texto></View>
          <Texto variante="subtitulo" tom="suave">›</Texto>
        </View>
      </Tocavel>
    </View>
  );
}
