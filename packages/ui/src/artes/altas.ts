/** As artes em pé (284 por 330), para a chegada do ingresso e os eventos a que a pessoa já foi. */
import type { ImageSourcePropType } from 'react-native';
import type { NomeDaArte } from './artes.ts';

/* eslint-disable @typescript-eslint/no-require-imports -- imagem estática: o empacotador só resolve com require literal. */
export const ALTAS: Readonly<Record<NomeDaArte, ImageSourcePropType>> = {
  libras: require('../../artes/libras-alta.png') as ImageSourcePropType,
  cinema: require('../../artes/cinema-alta.png') as ImageSourcePropType,
  feira: require('../../artes/feira-alta.png') as ImageSourcePropType,
  pixel: require('../../artes/pixel-alta.png') as ImageSourcePropType,
  cordel: require('../../artes/cordel-alta.png') as ImageSourcePropType,
  corrida: require('../../artes/corrida-alta.png') as ImageSourcePropType,
  forro: require('../../artes/forro-alta.png') as ImageSourcePropType,
  arcos: require('../../artes/arcos-alta.png') as ImageSourcePropType,
  livros: require('../../artes/livros-alta.png') as ImageSourcePropType,
  conversa: require('../../artes/conversa-alta.png') as ImageSourcePropType,
  quadros: require('../../artes/quadros-alta.png') as ImageSourcePropType,
  barras: require('../../artes/barras-alta.png') as ImageSourcePropType,
  bola: require('../../artes/bola-alta.png') as ImageSourcePropType,
  aneis: require('../../artes/aneis-alta.png') as ImageSourcePropType,
};
/* eslint-enable @typescript-eslint/no-require-imports */
