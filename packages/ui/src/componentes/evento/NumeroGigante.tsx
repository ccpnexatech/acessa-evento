/** Um número que enche a largura da página, com a frase embaixo, lidos de uma vez. A letra grande do aparelho aumenta a frase; o número já é enorme. */
import { View } from 'react-native';
import { Texto } from '../base/Texto.tsx';

export function NumeroGigante({ numero, frase, cor }: { readonly numero: number; readonly frase: string; readonly cor: string }) {
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={`${numero} ${frase}`} accessibilityLiveRegion="polite" style={{ paddingHorizontal: 24 }}>
      <Texto variante="display" maxFontSizeMultiplier={1.2} style={{ color: cor, fontSize: 92, lineHeight: 96, letterSpacing: -6 }}>{String(numero)}</Texto>
      <Texto variante="titulo" peso="700" style={{ color: cor, fontSize: 25, lineHeight: 30 }}>{frase}</Texto>
    </View>
  );
}
