/** Textos e medidas de "Minhas credenciais". Regras puras. */
import { espaco } from '@acessa-evento/tokens';
import { periodoCurto } from '../../shared/formato';
import { NOME_DA_CATEGORIA } from '../../shared/portao/rotulos';
import type { MinhaCredencial } from './modelo';

export const nomeDaCategoria = (credencial: MinhaCredencial): string => NOME_DA_CATEGORIA[credencial.categoria] ?? credencial.categoria;

export const tituloDaCredencial = (credencial: MinhaCredencial): string => `${nomeDaCategoria(credencial)}${credencial.parceiro ? ` · ${credencial.parceiro}` : ''}`;

export const linhasDaCredencial = (credencial: MinhaCredencial): readonly string[] => [
  credencial.evento.nome,
  `${periodoCurto(credencial.evento.inicio, credencial.evento.fim)} · ${credencial.evento.local}`,
  credencial.revogada ? 'Credencial cancelada. Procure a organização.' : 'Mostre este QR na entrada. Funciona sem internet.',
];

/** Eventos das credenciais válidas, sem repetir: deles vêm os avisos. */
export const eventosComCredencial = (credenciais: readonly MinhaCredencial[]): string[] =>
  [...new Set(credenciais.filter((credencial) => !credencial.revogada).map((credencial) => credencial.evento.slug))];

/** Lado do QR: a largura de uma coluna menos as margens do cartão, nunca mais de 300 pt. */
export const ladoDoQr = (larguraDaJanela: number, colunas: number): number => {
  const coluna = (larguraDaJanela - espaco['4'] * 2 - espaco['4'] * (colunas - 1)) / colunas;
  return Math.floor(Math.min(coluna - espaco['8'], 300));
};
