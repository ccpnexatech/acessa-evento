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

const RECURSOS = new Set<string>(FILTROS_RECURSO.map((r) => r.valor));
const TIPOS = new Set<string>(TIPOS_EVENTO.map((t) => t.valor));

/** Lê sem confiar no arquivo: valor desconhecido é descartado. */
export async function lerInteresses(cofre: Cofre): Promise<Interesses> {
  const salvo = await lerJson<{ recursos?: unknown; tipos?: unknown }>(cofre, CHAVE).catch(() => null);
  const lista = (v: unknown, validos: Set<string>) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && validos.has(x)) : []);
  return {
    recursos: lista(salvo?.recursos, RECURSOS) as RecursoEvento[],
    tipos: lista(salvo?.tipos, TIPOS) as TipoEvento[],
  };
}

export async function gravarInteresses(cofre: Cofre, i: Interesses): Promise<void> {
  await cofre.gravar(CHAVE, JSON.stringify({ recursos: i.recursos, tipos: i.tipos }));
}

/** O evento casa com algum interesse: oferece um recurso pedido ou é de uma categoria escolhida. */
export function combina(e: { readonly recursosOferecidos: readonly RecursoEvento[]; readonly tipo?: TipoEvento }, i: Interesses): boolean {
  return i.recursos.some((r) => e.recursosOferecidos.includes(r)) || Boolean(e.tipo && i.tipos.includes(e.tipo));
}
