/** Conferências pequenas que a validação do grafo e dos canais usa. Puro. */
import { ErroGrafo } from './tipos.ts';

export const ID = /^[a-z0-9-]{1,40}$/;

export const objeto = (valor: unknown): valor is Record<string, unknown> => typeof valor === 'object' && valor !== null && !Array.isArray(valor);

export function texto(valor: unknown, onde: string, maximo: number): string {
  if (typeof valor !== 'string' || !valor.trim() || valor.length > maximo) throw new ErroGrafo(`${onde}: texto obrigatório, até ${maximo} caracteres.`);
  return valor.trim();
}
