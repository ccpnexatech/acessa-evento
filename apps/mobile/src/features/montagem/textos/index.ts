/** Os textos de cada peça e de cada demonstração, achados pelo nome. */
import type { Guia } from '@acessa-evento/ui';
import type { ConfiguracaoDaPeca } from './configuracao';
import { CONFIGURACOES_DA_ENTRADA } from './configuracoesDaEntrada';
import { CONFIGURACOES_DA_FEIRA } from './configuracoesDaFeira';
import { GUIAS_DA_ENTRADA } from './guiasDaEntrada';
import { GUIAS_DA_FEIRA } from './guiasDaFeira';
import { GUIAS_DO_EVENTO } from './guiasDoEvento';
import { GUIAS_DO_FIM } from './guiasDoFim';

const CONFIGURACOES: Readonly<Record<string, ConfiguracaoDaPeca>> = { ...CONFIGURACOES_DA_ENTRADA, ...CONFIGURACOES_DA_FEIRA };
const GUIAS: Readonly<Record<string, Guia>> = { ...GUIAS_DO_EVENTO, ...GUIAS_DA_ENTRADA, ...GUIAS_DA_FEIRA, ...GUIAS_DO_FIM };

export const configuracaoDa = (peca: string): ConfiguracaoDaPeca | undefined => CONFIGURACOES[peca];
export const guiaDa = (tela: string): Guia | undefined => GUIAS[tela];
export { PECAS, pecaPorId } from './pecas';
export type { IdDaPeca, PecaDoEvento } from './pecas';
export type { CampoDoItem, ConfiguracaoDaPeca } from './configuracao';
