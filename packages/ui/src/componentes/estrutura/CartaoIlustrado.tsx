/** Cartão colorido com um desenho no canto e o nome embaixo (as situações da Ajuda). O branco passa de 5:1 nas quatro cores. */
import { Image, StyleSheet, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

const CORES = { anil: '#3b3f8f', petroleo: '#146b6b', vinho: '#7a1f3d', roxo: '#5b3a86' } as const;
export type CorDoCartao = keyof typeof CORES;

interface Props {
  readonly rotulo: string;
  readonly cor: CorDoCartao;
  readonly imagem: ImageSourcePropType;
  readonly aberto: boolean;
  readonly onPress: () => void;
}

export function CartaoIlustrado({ rotulo, cor, imagem, aberto, onPress }: Props) {
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={rotulo} accessibilityState={{ expanded: aberto }} vibracao="leve" onPress={onPress}>
      <View style={[estilos.cartao, { backgroundColor: CORES[cor] }]}>
        <View style={estilos.desenho} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Image source={imagem} accessible={false} style={estilos.imagem} /></View>
        <Texto variante="subtitulo" tom="branco">{rotulo}</Texto>
      </View>
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  cartao: { minHeight: 120, justifyContent: 'flex-end', overflow: 'hidden', borderRadius: 26, paddingHorizontal: 16, paddingTop: 84, paddingBottom: 13 },
  desenho: { position: 'absolute', right: 6, top: 2 },
  imagem: { width: 88, height: 88 },
});
