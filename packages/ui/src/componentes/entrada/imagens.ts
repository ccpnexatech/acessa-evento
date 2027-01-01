/** Os desenhos da entrada (ADR 0058), do quadro aprovado: artes de evento, rostos inventados e os cartões prontos. */
import type { ImageSourcePropType } from 'react-native';

/* eslint-disable @typescript-eslint/no-require-imports -- imagem estática: o empacotador só resolve com require literal. */
export const ARTES_DA_ENTRADA = {
  libras: require('../../../entrada/arte-libras.png') as ImageSourcePropType,
  cinema: require('../../../entrada/arte-cinema.png') as ImageSourcePropType,
  feira: require('../../../entrada/arte-feira.png') as ImageSourcePropType,
  pixel: require('../../../entrada/arte-pixel.png') as ImageSourcePropType,
  cordel: require('../../../entrada/arte-cordel.png') as ImageSourcePropType,
  corrida: require('../../../entrada/arte-corrida.png') as ImageSourcePropType,
  forro: require('../../../entrada/arte-forro.png') as ImageSourcePropType,
} as const;
export const ROSTOS: readonly ImageSourcePropType[] = [
  require('../../../entrada/rosto-0.png') as ImageSourcePropType,
  require('../../../entrada/rosto-1.png') as ImageSourcePropType,
  require('../../../entrada/rosto-2.png') as ImageSourcePropType,
  require('../../../entrada/rosto-3.png') as ImageSourcePropType,
  require('../../../entrada/rosto-4.png') as ImageSourcePropType,
  require('../../../entrada/rosto-5.png') as ImageSourcePropType,
  require('../../../entrada/rosto-6.png') as ImageSourcePropType,
  require('../../../entrada/rosto-7.png') as ImageSourcePropType,
  require('../../../entrada/rosto-8.png') as ImageSourcePropType,
  require('../../../entrada/rosto-9.png') as ImageSourcePropType,
  require('../../../entrada/rosto-10.png') as ImageSourcePropType,
  require('../../../entrada/rosto-11.png') as ImageSourcePropType,
];
export const INGRESSO = require('../../../entrada/ingresso.png') as ImageSourcePropType;
export const CRACHA = require('../../../entrada/cracha.png') as ImageSourcePropType;
export const CINEMA = require('../../../entrada/cinema-grande.png') as ImageSourcePropType;
/* eslint-enable @typescript-eslint/no-require-imports */
