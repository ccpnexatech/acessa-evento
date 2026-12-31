/** A linha de furinhos que dá nome ao app. Enfeite: o leitor de tela pula. */
import { View } from 'react-native';

const FUROS = Array.from({ length: 23 }, (_, furo) => furo);

export function Picote({ cor }: { readonly cor: string }) {
  return (
    <View className="w-full flex-row justify-between opacity-40" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {FUROS.map((furo) => <View key={furo} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: cor }} />)}
    </View>
  );
}
