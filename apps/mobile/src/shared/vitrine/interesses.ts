/**
 * O que a pessoa contou nas boas-vindas que lhe interessa. Fica só neste
 * aparelho (nunca vai para a API) e serve para a vitrine mostrar "Para você".
 */
import { lerJson } from '../armazenamento/cofre';
import type { Cofre } from '../armazenamento/cofre';
import { FILTROS_RECURSO, TIPOS_EVENTO } from './vocabulario';
import type { RecursoEvento, TipoEvento } from './vocabulario';

export interface Interesses {
  readonly recursos: readonly RecursoEvento[];
  readonly tipos: readonly TipoEvento[];
}

export const SEM_INTERESSES: Interesses = { recursos: [], tipos: [] };
const CHAVE = 'interesses';

const RECURSOS = new Set<string>(FILTROS_RECURSO.map((filtro) => filtro.valor));
const TIPOS = new Set<string>(TIPOS_EVENTO.map((tipo) => tipo.valor));

/** Lê sem confiar no arquivo: valor desconhecido é descartado. */
export async function lerInteresses(cofre: Cofre): Promise<Interesses> {
  const salvo = await lerJson<{ recursos?: unknown; tipos?: unknown }>(cofre, CHAVE).catch(() => null);
  const lista = (valor: unknown, validos: Set<string>) => (Array.isArray(valor) ? valor.filter((item): item is string => typeof item === 'string' && validos.has(item)) : []);
  return {
    recursos: lista(salvo?.recursos, RECURSOS) as RecursoEvento[],
    tipos: lista(salvo?.tipos, TIPOS) as TipoEvento[],
  };
}

export async function gravarInteresses(cofre: Cofre, interesses: Interesses): Promise<void> {
  await cofre.gravar(CHAVE, JSON.stringify({ recursos: interesses.recursos, tipos: interesses.tipos }));
}

/** O evento casa com algum interesse: oferece um recurso pedido ou é de uma categoria escolhida. */
export function combina(evento: { readonly recursosOferecidos: readonly RecursoEvento[]; readonly tipo?: TipoEvento }, interesses: Interesses): boolean {
  return interesses.recursos.some((recurso) => evento.recursosOferecidos.includes(recurso)) || Boolean(evento.tipo && interesses.tipos.includes(evento.tipo));
}

/** "Libras, Legenda": o que a pessoa marcou que ajuda, na ordem do vocabulário. */
export const nomesDasAjudas = (interesses: Interesses | undefined): string =>
  FILTROS_RECURSO.filter((filtro) => interesses?.recursos.includes(filtro.valor)).map((filtro) => filtro.curto).join(', ');
