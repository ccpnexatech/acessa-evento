/** Validação dos campos que a pessoa escreve: texto, número e lista de textos. Puro. */
import { invalido } from './tipos-de-campo.ts';
import type { CampoDo, Valor } from './tipos-de-campo.ts';

export function validarTexto(campo: CampoDo<'texto'>, bruto: unknown): Valor {
  if (typeof bruto !== 'string') throw invalido(campo, 'escreva um texto.');
  const texto = campo.maiusculas ? bruto.trim().toUpperCase() : bruto.trim();
  const minimo = campo.min ?? 1;
  if (texto.length < minimo) throw invalido(campo, minimo > 1 ? `use pelo menos ${minimo} letras.` : 'preencha este campo.');
  if (texto.length > campo.max) throw invalido(campo, `use até ${campo.max} letras.`);
  if (campo.padrao && !campo.padrao.test(texto)) throw invalido(campo, 'formato inválido.');
  return texto;
}

export function validarNumero(campo: CampoDo<'inteiro' | 'numero'>, bruto: unknown): Valor {
  const inteiro = campo.tipo === 'inteiro';
  if (typeof bruto !== 'number' || !Number.isFinite(bruto) || (inteiro && !Number.isInteger(bruto))) {
    throw invalido(campo, inteiro ? 'informe um número inteiro.' : 'informe um número.');
  }
  if (campo.min !== undefined && bruto < campo.min) throw invalido(campo, `o mínimo é ${campo.min}.`);
  if (campo.max !== undefined && bruto > campo.max) throw invalido(campo, `o máximo é ${campo.max}.`);
  return bruto;
}

export function validarTextos(campo: CampoDo<'textos'>, bruto: unknown): Valor {
  if (!Array.isArray(bruto) || bruto.length > campo.maxItens) throw invalido(campo, `liste até ${campo.maxItens} itens.`);
  return bruto.map((item: unknown) => {
    const texto = typeof item === 'string' ? item.trim() : '';
    if (texto.length < 1 || texto.length > campo.max) throw invalido(campo, `cada item precisa ter até ${campo.max} letras.`);
    return texto;
  });
}
