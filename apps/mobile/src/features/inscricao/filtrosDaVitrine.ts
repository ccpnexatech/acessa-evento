/** Filtros da vitrine: o que vai para a API e o que se aplica na cópia salva. Regras puras. */
import { semAcento } from '../../shared/texto';
import type { RecursoEvento, TipoEvento } from '../../shared/vitrine/vocabulario';
import type { ResumoEvento } from './modelo';

/** A busca só vai para a API com 2 letras ou mais, como a API pede. */
export interface FiltrosEventos {
  readonly recurso?: RecursoEvento;
  readonly tipo?: TipoEvento;
  readonly busca?: string;
}

export const buscaValida = (texto: string | undefined): string | undefined => {
  const limpo = (texto ?? '').trim().replace(/\s+/g, ' ');
  return limpo.length >= 2 ? limpo.slice(0, 60) : undefined;
};

export const temFiltro = (filtros: FiltrosEventos): boolean => Boolean(filtros.recurso || filtros.tipo || buscaValida(filtros.busca));

/**
 * Filtros aplicados na cópia salva, quando o Explorar está sem internet
 * (ADR 0048). Busca por nome, local ou assunto, sem acento e sem maiúscula.
 */
export function filtrarLocal(eventos: readonly ResumoEvento[], filtros: FiltrosEventos): ResumoEvento[] {
  const busca = filtros.busca ? semAcento(filtros.busca) : null;
  return eventos.filter((evento) =>
    (!filtros.recurso || evento.recursosOferecidos.includes(filtros.recurso))
    && (!filtros.tipo || evento.tipo === filtros.tipo)
    && (!busca || [evento.nome, evento.local, ...(evento.termos ?? [])].some((texto) => semAcento(texto).includes(busca))));
}
