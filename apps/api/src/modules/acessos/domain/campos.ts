/** Leitura dos campos que chegam no corpo das requisições do controle de acesso. */
import { ErroDominio } from '../../../shared/dominio/erro.ts';

export const invalido = (mensagem: string) => new ErroDominio('dados_invalidos', mensagem);

export const objeto = (corpo: unknown): Record<string, unknown> =>
  (corpo !== null && typeof corpo === 'object' && !Array.isArray(corpo) ? corpo as Record<string, unknown> : {});

export const instante = (bruto: unknown, rotulo: string): string | null => {
  if (bruto === undefined || bruto === null || bruto === '') return null;
  const milissegundos = typeof bruto === 'string' ? Date.parse(bruto) : Number.NaN;
  if (Number.isNaN(milissegundos)) throw invalido(`${rotulo}: informe data e hora.`);
  return new Date(milissegundos).toISOString();
};

export const texto = (bruto: unknown, rotulo: string, minimo: number, maximo: number): string => {
  const limpo = typeof bruto === 'string' ? bruto.trim() : '';
  if (limpo.length < minimo || limpo.length > maximo) throw invalido(`${rotulo}: use de ${minimo} a ${maximo} letras.`);
  return limpo;
};
