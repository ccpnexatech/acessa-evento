/** Validação dos campos com formato fixo: sim ou não, item da lista, data, hora, endereço, CNPJ e opções. Puro. */
import { UUID } from '../../../shared/dominio/erro.ts';
import { cnpjValido } from './cnpj.ts';
import { invalido } from './tipos-de-campo.ts';
import type { Campo, CampoDo, Valor } from './tipos-de-campo.ts';

export function validarBooleano(campo: Campo, bruto: unknown): Valor {
  if (typeof bruto !== 'boolean') throw invalido(campo, 'responda sim ou não.');
  return bruto;
}

export function validarUuid(campo: Campo, bruto: unknown): Valor {
  if (typeof bruto !== 'string' || !UUID.test(bruto)) throw invalido(campo, 'escolha um item da lista.');
  return bruto.toLowerCase();
}

export function validarInstante(campo: Campo, bruto: unknown): Valor {
  const milissegundos = typeof bruto === 'string' ? Date.parse(bruto) : Number.NaN;
  if (Number.isNaN(milissegundos)) throw invalido(campo, 'informe data e hora.');
  return new Date(milissegundos).toISOString();
}

export function validarData(campo: Campo, bruto: unknown): Valor {
  const valida = typeof bruto === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(bruto) && new Date(`${bruto}T00:00:00Z`).toISOString().startsWith(bruto);
  if (!valida) throw invalido(campo, 'informe uma data.');
  return bruto as string;
}

export function validarUrl(campo: Campo, bruto: unknown): Valor {
  const valida = typeof bruto === 'string' && bruto.length <= 300 && URL.canParse(bruto) && new URL(bruto).protocol === 'https:';
  if (!valida) throw invalido(campo, 'informe um endereço que comece com https://.');
  return bruto as string;
}

export function validarCnpj(campo: Campo, bruto: unknown): Valor {
  const cnpj = typeof bruto === 'string' ? cnpjValido(bruto) : null;
  if (!cnpj) throw invalido(campo, 'confira os 14 números do CNPJ.');
  return cnpj;
}

export function validarOpcao(campo: CampoDo<'opcao'>, bruto: unknown): Valor {
  if (typeof bruto !== 'string' || !campo.opcoes.includes(bruto)) throw invalido(campo, 'escolha uma das opções.');
  return bruto;
}

export function validarOpcoes(campo: CampoDo<'opcoes'>, bruto: unknown): Valor {
  if (!Array.isArray(bruto) || bruto.some((item) => typeof item !== 'string' || !campo.opcoes.includes(item))) throw invalido(campo, 'escolha entre as opções da lista.');
  return [...new Set(bruto as string[])];
}
