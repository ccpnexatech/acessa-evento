/** Topo da página do evento: a arte de ponta a ponta com o nome grande na letra dela, que é o título da tela. */
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { ArteDeFundo } from './ArteDeFundo.tsx';
import { letraDaArte } from './NomeNaArte.tsx';

interface Props {
  readonly nome: string;
  readonly arte?: string | null | undefined;
  readonly tipo?: string | null | undefined;
  readonly children?: ReactNode;
}

/** O nome ocupa a mesma parte do desenho que ocupa no ingresso. */
const arteDe = (largura: number) => `${Math.round((largura / 342) * 100) + 12}%` as const;

export function CapaComArte({ nome, arte, tipo, children }: Props) {
  const { fontes } = useTema();
  const desenho = ARTES[arteDoEvento(arte, tipo)];
  return (
    <View testID="capa-do-evento" className="rounded-cartao min-h-[220px] overflow-hidden" style={{ backgroundColor: desenho.fundo }}>
      <ArteDeFundo imagem={desenho.imagem} />
      <View className="flex-1 justify-between gap-4 p-5">
        <View style={{ maxWidth: arteDe(desenho.largura), marginTop: desenho.topo * 1.6 }}><Texto accessibilityRole="header" variante="tituloGrande" peso="800" style={letraDaArte(desenho, fontes, 1.2)}>{nome}</Texto></View>
        {children}
      </View>
    </View>
  );
}
