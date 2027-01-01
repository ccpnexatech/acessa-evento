/** O palco de um desenho da entrada, medido para uma tela de 390 e ampliado com ela. É enfeite: o texto da tela diz tudo. */
import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Esmaecer } from '../estrutura/Esmaecer.tsx';

export const LARGURA_DO_DESENHO = 390;

interface Props {
  readonly altura: number;
  readonly fundo: string;
  /** Altura da faixa que apaga o desenho embaixo, para o texto começar limpo. */
  readonly some?: number;
  readonly children: ReactNode;
}

export function Cena({ altura, fundo, some, children }: Props) {
  const escala = useWindowDimensions().width / LARGURA_DO_DESENHO;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: altura * escala, overflow: 'hidden', backgroundColor: fundo }}>
      <View style={{ width: LARGURA_DO_DESENHO, height: altura, transform: [{ scale: escala }], transformOrigin: 'top left' }}>{children}</View>
      {some ? <Esmaecer lado="base" altura={some * escala} cheio={0.82} /> : null}
    </View>
  );
}
