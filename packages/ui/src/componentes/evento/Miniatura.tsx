/** Um pedacinho da arte do evento num quadrado arredondado: identifica o evento numa lista. É só desenho; o nome vai escrito ao lado. */
import { Image, View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';

/** O centro do desenho no ingresso de 342 por 164, e quanto dele aparece. */
const CENTRO = { x: 196, y: 108 } as const;
const PARTE = 92;

export function Miniatura({ arte, tipo, tamanho = 54 }: { readonly arte?: string | null | undefined; readonly tipo?: string | null | undefined; readonly tamanho?: number }) {
  const desenho = ARTES[arteDoEvento(arte, tipo)];
  const escala = tamanho / PARTE;
  return (
    <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: tamanho, height: tamanho, borderRadius: tamanho * 0.3, overflow: 'hidden', backgroundColor: desenho.fundo }}>
      <Image source={desenho.imagem} accessible={false} style={{ position: 'absolute', width: 342 * escala, height: 164 * escala, left: tamanho / 2 - CENTRO.x * escala, top: tamanho / 2 - CENTRO.y * escala }} />
    </View>
  );
}
