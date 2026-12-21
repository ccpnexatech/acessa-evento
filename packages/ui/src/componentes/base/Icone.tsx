/**
 * Ícones do kit: um conjunto fechado de traço fino (Material Community,
 * versão contorno). Ícone nunca vem sozinho quando informa algo: o rótulo
 * fica escrito ao lado, e o ícone sai do leitor de tela.
 */
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { iconesDaInterface } from './iconesDaInterface.ts';
import { iconesDoEvento } from './iconesDoEvento.ts';

export const icones = { ...iconesDaInterface, ...iconesDoEvento } as const;
export type NomeIcone = keyof typeof icones;

export function Icone({ nome, tamanho = 24, cor }: { readonly nome: NomeIcone; readonly tamanho?: number; readonly cor?: string }) {
  const { cartela } = useTema();
  return (
    <MaterialCommunityIcons
      name={icones[nome]}
      size={tamanho}
      color={cor ?? cartela.texto}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID={`icone-${nome}`}
    />
  );
}
