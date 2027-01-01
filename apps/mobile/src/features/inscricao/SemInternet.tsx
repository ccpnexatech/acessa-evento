/** Pílula preta ao lado do título: está sem internet, e tocar explica o que continua funcionando. */
import { View } from 'react-native';
import { Texto, Tocavel } from '@acessa-evento/ui';

export function SemInternet({ onPress }: { readonly onPress: () => void }) {
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel="Sem internet" accessibilityHint="Mostra o que continua funcionando" onPress={onPress}>
      <View className="h-12 justify-center rounded-pilula bg-marca px-4"><Texto variante="legenda" peso="600" tom="sobreMarca">Sem internet</Texto></View>
    </Tocavel>
  );
}
