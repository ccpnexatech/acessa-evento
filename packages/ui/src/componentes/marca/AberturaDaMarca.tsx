/**
 * A primeira tela do app: o sol e o papel picotado ocupam a página inteira, com
 * o nome embaixo e as ações no rodapé. O sol sobe uma vez; com "reduzir
 * movimento", ele já está no lugar.
 */
import type { ReactNode } from 'react';
import { Image, View, useWindowDimensions } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { POENTE } from '../../marca.ts';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { Picote } from './Picote.tsx';

/* eslint-disable-next-line @typescript-eslint/no-require-imports -- imagem estática: o empacotador só resolve com require literal. */
const NOME = require('../../../marca/nome.png') as ImageSourcePropType;

export function AberturaDaMarca({ frase, children }: { readonly frase: string; readonly children: ReactNode }) {
  const { reduzirMovimento } = useTema();
  const { width: largura, height: altura } = useWindowDimensions();
  const margens = useMargensSeguras();
  const sol = Math.min(largura * 0.74, altura * 0.36);
  const disco = Math.max(largura * 1.12, sol * 1.4);
  const centro = altura * 0.32;
  const redondo = (lado: number, cor: string) => ({ position: 'absolute' as const, width: lado, height: lado, borderRadius: lado / 2, left: (largura - lado) / 2, top: centro - lado / 2, backgroundColor: cor });
  return (
    <View testID="abertura-da-marca" style={{ flex: 1, backgroundColor: POENTE.vinho, paddingBottom: margens.bottom + 16 }}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: centro, backgroundColor: POENTE.papel }} />
      <View style={redondo(disco, POENTE.papel)} />
      <Animated.View entering={reduzirMovimento ? undefined : FadeInDown.duration(700)} style={redondo(sol, POENTE.sol)} />
      <View className="flex-1 items-center justify-end gap-4 px-5" style={{ paddingTop: centro + disco / 2 }}>
        <Image source={NOME} accessible accessibilityRole="image" accessibilityLabel="Picote" resizeMode="contain" style={{ width: 190, height: 66 }} />
        <Texto accessibilityRole="header" variante="subtitulo" centro style={{ color: POENTE.claro }}>{frase}</Texto>
        <Picote cor={POENTE.papel} />
        <View className="w-full max-w-[480px] gap-2">{children}</View>
      </View>
    </View>
  );
}
