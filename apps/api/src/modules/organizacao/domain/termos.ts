/** Termos-chave da vitrine (ADR 0042), que chegam junto com os campos do evento. */
import { ErroDominio } from '../../../shared/dominio/erro.ts';
import type { Valores } from '../../cadastros/domain/campos.ts';

/** Termos-chave da vitrine (ADR 0042): até 8, de 2 a 30 letras, sem repetir. */
export function validarTermos(valor: unknown): string[] {
  if (!Array.isArray(valor) || valor.some((termo) => typeof termo !== 'string')) throw new ErroDominio('dados_invalidos', 'Termos-chave: envie uma lista de palavras.');
  const termos = [...new Set((valor as string[]).map((termo) => termo.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR')).filter(Boolean))];
  if (termos.length > 8) throw new ErroDominio('dados_invalidos', 'Termos-chave: use até 8.');
  if (termos.some((termo) => termo.length < 2 || termo.length > 30)) throw new ErroDominio('dados_invalidos', 'Termos-chave: cada um com 2 a 30 letras.');
  return termos;
}

export const comTermos = (corpo: unknown, valores: Valores): Valores => {
  const termos = corpo !== null && typeof corpo === 'object' ? (corpo as Record<string, unknown>)['termos'] : undefined;
  return termos === undefined ? valores : { ...valores, termos: validarTermos(termos) };
};

export const semTermos = (corpo: unknown): unknown => {
  if (corpo === null || typeof corpo !== 'object' || Array.isArray(corpo)) return corpo;
  return Object.fromEntries(Object.entries(corpo).filter(([chave]) => chave !== 'termos'));
};
