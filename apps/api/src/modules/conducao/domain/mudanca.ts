/** Adiar e cancelar: o novo dia e o motivo que as pessoas vão ler (feature 13). */
import { validarCampos } from '../../cadastros/domain/campos.ts';
import type { Campos, Valores } from '../../cadastros/domain/campos.ts';

const motivo = { tipo: 'texto', rotulo: 'Motivo', min: 3, max: 200, obrigatorio: true } as const;

const CAMPOS_ADIAR: Campos = {
  inicio: { tipo: 'data', rotulo: 'Novo primeiro dia', obrigatorio: true },
  fim: { tipo: 'data', rotulo: 'Novo último dia', obrigatorio: true },
  motivo,
};

export const validarAdiamento = (corpo: unknown): Valores => validarCampos(CAMPOS_ADIAR, corpo, 'criar');
export const validarCancelamento = (corpo: unknown): Valores => validarCampos({ motivo }, corpo, 'criar');
