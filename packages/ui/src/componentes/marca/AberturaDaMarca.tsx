/**
 * A primeira tela do app: o sol e o papel picotado ocupam a página inteira, com
 * o nome embaixo e as ações no rodapé. O sol sobe uma vez; com "reduzir
 * movimento", ele já está no lugar.
 */
import type { ReactNode } from 'react';
import { Image, useWindowDimensions, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { POENTE } from '../../marca.ts';
import { useTema } from '../../tema/contexto.ts';
import { useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { Alvorada } from './Alvorada.tsx';

/* eslint-disable-next-line @typescript-eslint/no-require-imports -- imagem estática: o empacotador só resolve com require literal. */
const NOME = require('../../../marca/nome.png') as ImageSourcePropType;

export function AberturaDaMarca({ children }: { readonly children: ReactNode }) {
  const { reduzirMovimento } = useTema();
  const { width: largura, height: altura } = useWindowDimensions();
  const margens = useMargensSeguras();
  // Medidas do quadro (390 por 844); em tela baixa ou larga, encolhe para o rodapé caber.
  const escala = Math.min(largura / 390, altura / 844);
  const centro = 282 * escala;
  const sol = 304 * escala;
  return (
    <View testID="abertura-da-marca" style={{ flex: 1, backgroundColor: POENTE.vinho }}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: centro, backgroundColor: POENTE.papel }} />
      <Alvorada largura={largura} altura={altura} centro={centro} escala={escala} />
      <Animated.View entering={reduzirMovimento ? undefined : FadeInDown.duration(700)} style={{ position: 'absolute', width: sol, height: sol, borderRadius: sol / 2, left: (largura - sol) / 2, top: centro - sol / 2, backgroundColor: POENTE.sol }} />
      <Image source={NOME} accessible accessibilityRole="header" accessibilityLabel="Picote" resizeMode="contain" style={{ position: 'absolute', left: (largura - 197 * escala) / 2, top: 541 * escala, width: 197 * escala, height: 81 * escala }} />
      <View style={{ flex: 1, justifyContent: 'flex-end', gap: 2, width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: Math.max(margens.bottom, 8) }}>{children}</View>
    </View>
  );
}
