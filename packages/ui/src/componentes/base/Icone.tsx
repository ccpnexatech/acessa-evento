/**
 * Ícones do kit: os traços do quadro aprovado (ADR 0058), num conjunto fechado.
 * Ícone nunca vem sozinho quando informa algo: o rótulo fica escrito ao lado
 * ou no nome do botão, e o ícone sai do leitor de tela.
 */
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTema } from '../../tema/contexto.ts';
import { iconesDaInterface } from './iconesDaInterface.ts';
import { iconesDasPecas } from './iconesDasPecas.ts';
import { iconesDoEvento } from './iconesDoEvento.ts';

export const icones = { ...iconesDaInterface, ...iconesDoEvento, ...iconesDasPecas } as const;
export type NomeIcone = keyof typeof icones;

/** Estes dois dizem "ligado": são o mesmo desenho, cheio. */
const CHEIOS: ReadonlySet<NomeIcone> = new Set(['salvo', 'favoritado']);

interface Props {
  readonly nome: NomeIcone;
  readonly tamanho?: number;
  readonly cor?: string;
  /** Espessura do traço; o desenho usa 1.8 em quase tudo. */
  readonly traco?: number;
  /** Desenho preenchido: a aba Ingressos aberta. */
  readonly cheio?: boolean;
}

export function Icone({ nome, tamanho = 24, cor, traco = 1.8, cheio = false }: Props) {
  const { cartela } = useTema();
  const tinta = cor ?? cartela.texto;
  return (
    <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID={`icone-${nome}`}>
      <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill={cheio || CHEIOS.has(nome) ? tinta : 'none'}>
        <Path d={icones[nome]} stroke={tinta} strokeWidth={traco} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}
