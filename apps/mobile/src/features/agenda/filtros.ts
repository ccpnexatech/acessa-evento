/**
 * Filtros da agenda como regras puras: busca, recursos, favoritas
 * e o dia escolhido. Sem React.
 */
import { semAcento } from '../../shared/texto';
import type { Atividade, Recurso } from './modelo';
import { diaLocal } from './tempo';

export interface Filtro {
  readonly busca: string;
  readonly recursos: readonly Recurso[];
  readonly soFavoritas: boolean;
}

export function filtrar(atividades: readonly Atividade[], filtro: Filtro, favoritas: ReadonlySet<string>): Atividade[] {
  const termo = semAcento(filtro.busca.trim());
  return atividades.filter((atividade) =>
    (!filtro.soFavoritas || favoritas.has(atividade.id))
    && filtro.recursos.every((recurso) => atividade.recursos.includes(recurso))
    && (!termo || semAcento([atividade.titulo, atividade.resumo ?? '', ...atividade.palestrantes.map((palestrante) => palestrante.nome)].join(' ')).includes(termo)));
}

export const RECURSOS_FILTRAVEIS: readonly Recurso[] = ['libras', 'legenda', 'audiodescricao'];

export const FILTRO_VAZIO: Filtro = { busca: '', recursos: [], soFavoritas: false };

export const temFiltro = (filtro: Filtro): boolean => Boolean(filtro.busca || filtro.recursos.length || filtro.soFavoritas);

export const alternarRecurso = (recursos: readonly Recurso[], recurso: Recurso): readonly Recurso[] =>
  (recursos.includes(recurso) ? recursos.filter((marcado) => marcado !== recurso) : [...recursos, recurso]);

interface Consulta {
  readonly dia: string | null;
  readonly fuso: string;
  readonly filtro: Filtro;
  readonly favoritas: ReadonlySet<string>;
}

/** Só as atividades do dia, filtradas. */
export const atividadesDoDia = (atividades: readonly Atividade[], { dia, fuso, filtro, favoritas }: Consulta): Atividade[] =>
  filtrar(atividades.filter((atividade) => diaLocal(atividade.inicio, fuso) === dia), filtro, favoritas);
