/**
 * As artes do ingresso (ADR 0056): desenho, cores e letra de cada uma. Lista
 * fechada, a mesma da coluna `evento.arte`. O contraste do texto sobre o fundo
 * e sobre o canhoto é conferido em artes.test.tsx.
 */
import type { ImageSourcePropType } from 'react-native';

export interface Arte {
  readonly imagem: ImageSourcePropType;
  readonly fundo: string;
  readonly texto: string;
  readonly canhoto: string;
  readonly sobreCanhoto: string;
  /** Letra própria da arte; nula usa a letra do kit. */
  readonly fonte: string | null;
  readonly tamanho: number;
  readonly linha: number;
  /** Largura do nome antes de encostar no desenho. */
  readonly largura: number;
  /** Espaço no alto para o nome não cair em cima do desenho. */
  readonly topo: number;
  /** Cor da página da chegada e do texto sobre ela, quando não são as do canhoto. */
  readonly chegada?: readonly [fundo: string, texto: string];
  /** Listras que continuam acima do desenho quando ele aparece grande. */
  readonly toldo?: readonly string[];
}

/* eslint-disable @typescript-eslint/no-require-imports -- imagem estática: o empacotador só resolve com require literal. */
const LISTA = {
  libras: { imagem: require('../../artes/libras.png') as ImageSourcePropType, fundo: '#0b5a41', texto: '#ffffff', canhoto: '#ffcf4d', sobreCanhoto: '#0a3d2d', fonte: 'Fredoka_600SemiBold', tamanho: 25, linha: 27, largura: 122, topo: 0 },
  cinema: { imagem: require('../../artes/cinema.png') as ImageSourcePropType, fundo: '#1c0d3a', texto: '#ffffff', canhoto: '#c92b5b', sobreCanhoto: '#ffffff', fonte: 'Limelight_400Regular', tamanho: 20, linha: 23, largura: 116, topo: 0 },
  feira: { imagem: require('../../artes/feira.png') as ImageSourcePropType, fundo: '#ffe7c2', texto: '#4d1600', canhoto: '#c23a05', sobreCanhoto: '#ffffff', fonte: 'BricolageGrotesque_800ExtraBold', tamanho: 22, linha: 23, largura: 190, topo: 28, chegada: ['#146b6b', '#ffffff'], toldo: ['#e4480c', '#ffffff'] },
  pixel: { imagem: require('../../artes/pixel.png') as ImageSourcePropType, fundo: '#1333a8', texto: '#ffffff', canhoto: '#ffd93b', sobreCanhoto: '#0a1c66', fonte: 'PixelifySans_600SemiBold', tamanho: 26, linha: 25, largura: 130, topo: 0 },
  cordel: { imagem: require('../../artes/cordel.png') as ImageSourcePropType, fundo: '#f2dfb6', texto: '#1b1410', canhoto: '#1b1410', sobreCanhoto: '#f2dfb6', fonte: 'AlfaSlabOne_400Regular', tamanho: 19, linha: 21, largura: 124, topo: 0 },
  corrida: { imagem: require('../../artes/corrida.png') as ImageSourcePropType, fundo: '#07505c', texto: '#ffffff', canhoto: '#ff6a4d', sobreCanhoto: '#2b0a02', fonte: 'SairaExtraCondensed_800ExtraBold', tamanho: 37, linha: 33, largura: 130, topo: 0 },
  forro: { imagem: require('../../artes/forro.png') as ImageSourcePropType, fundo: '#9c1150', texto: '#ffffff', canhoto: '#ffc53d', sobreCanhoto: '#4a0425', fonte: 'Shrikhand_400Regular', tamanho: 24, linha: 25, largura: 128, topo: 30 },
  arcos: { imagem: require('../../artes/arcos.png') as ImageSourcePropType, fundo: '#48505e', texto: '#ffffff', canhoto: '#d3d8e0', sobreCanhoto: '#2b303a', fonte: null, tamanho: 30, linha: 31, largura: 150, topo: 0, chegada: ['#cdd4dd', '#111113'] },
  livros: { imagem: require('../../artes/livros.png') as ImageSourcePropType, fundo: '#1f3fa6', texto: '#ffffff', canhoto: '#ffd23f', sobreCanhoto: '#14245c', fonte: null, tamanho: 22, linha: 25, largura: 130, topo: 0 },
  conversa: { imagem: require('../../artes/conversa.png') as ImageSourcePropType, fundo: '#12324a', texto: '#ffffff', canhoto: '#ff8a5c', sobreCanhoto: '#12324a', fonte: null, tamanho: 22, linha: 25, largura: 130, topo: 0 },
  quadros: { imagem: require('../../artes/quadros.png') as ImageSourcePropType, fundo: '#a3321a', texto: '#ffffff', canhoto: '#ffdcc4', sobreCanhoto: '#5e1a0b', fonte: null, tamanho: 22, linha: 25, largura: 130, topo: 0 },
  barras: { imagem: require('../../artes/barras.png') as ImageSourcePropType, fundo: '#5a1a6b', texto: '#ffffff', canhoto: '#ffc53d', sobreCanhoto: '#36103f', fonte: null, tamanho: 22, linha: 25, largura: 130, topo: 0 },
  bola: { imagem: require('../../artes/bola.png') as ImageSourcePropType, fundo: '#0b5f4a', texto: '#ffffff', canhoto: '#c9ef5a', sobreCanhoto: '#083b2e', fonte: null, tamanho: 22, linha: 25, largura: 130, topo: 0 },
  aneis: { imagem: require('../../artes/aneis.png') as ImageSourcePropType, fundo: '#3b3f8f', texto: '#ffffff', canhoto: '#f6b8c8', sobreCanhoto: '#23265c', fonte: null, tamanho: 22, linha: 25, largura: 130, topo: 0 },
} as const satisfies Record<string, Arte>;
/* eslint-enable @typescript-eslint/no-require-imports */

export type NomeDaArte = keyof typeof LISTA;
export const ARTES: Readonly<Record<NomeDaArte, Arte>> = LISTA;
export const NOMES_DAS_ARTES = Object.keys(ARTES) as NomeDaArte[];

const ARTE_DO_TIPO: Readonly<Record<string, NomeDaArte>> = {
  congresso: 'conversa', feira: 'feira', festival: 'barras', show: 'aneis', curso: 'livros', esporte: 'bola', cultura: 'quadros', encontro: 'arcos',
};

/** A arte escolhida, ou a do tipo do evento. Nome que este app não conhece cai na do tipo. */
export function arteDoEvento(arte: string | null | undefined, tipo?: string | null): NomeDaArte {
  if (arte && Object.hasOwn(ARTES, arte)) return arte as NomeDaArte;
  return ARTE_DO_TIPO[tipo ?? ''] ?? 'arcos';
}
