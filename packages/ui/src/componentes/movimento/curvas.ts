/** As curvas do protótipo (ADR 0060). Mudar um movimento começa no quadro, não aqui. */
import { cubicBezier } from 'react-native-reanimated';

export const CURVAS = {
  anel: cubicBezier(0.15, 0.8, 0.25, 1),
  aperta: cubicBezier(0.2, 1.4, 0.4, 1),
  assenta: cubicBezier(0.2, 1.1, 0.35, 1),
  brota: cubicBezier(0.2, 1.4, 0.35, 1),
  bola: cubicBezier(0.3, 1.4, 0.4, 1),
  cai: cubicBezier(0.4, 0.1, 0.7, 1),
  desce: cubicBezier(0.2, 0.9, 0.3, 1),
  desliza: cubicBezier(0.3, 1.3, 0.45, 1),
  entraNaPagina: cubicBezier(0.3, 1.05, 0.4, 1),
  dobra: cubicBezier(0.3, 0.95, 0.3, 1),
  gira: cubicBezier(0.35, 0.9, 0.3, 1),
  giraNaChegada: cubicBezier(0.3, 1.15, 0.35, 1),
  fura: cubicBezier(0.3, 1.6, 0.4, 1),
  leva: cubicBezier(0.5, -0.2, 0.3, 1.2),
  bolinha: cubicBezier(0.5, -0.25, 0.3, 1.2),
  lista: cubicBezier(0.3, 1.1, 0.4, 1),
  marca: cubicBezier(0.3, 1.7, 0.4, 1),
  pilula: cubicBezier(0.3, 1.35, 0.45, 1),
  senta: cubicBezier(0.2, 1.2, 0.35, 1),
  sobe: cubicBezier(0.2, 0.95, 0.3, 1),
  surge: cubicBezier(0.2, 0.75, 0.25, 1),
  voa: cubicBezier(0.15, 0.75, 0.35, 1),
  zoom: cubicBezier(0.7, 0, 0.2, 1),
  vira: cubicBezier(0.3, 1.12, 0.35, 1),
} as const;
export type Curva = keyof typeof CURVAS;
