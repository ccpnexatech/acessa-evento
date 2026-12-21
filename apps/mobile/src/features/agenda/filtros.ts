/**
 * Filtros da agenda como regras puras: ligar e desligar um recurso, saber se
 * há filtro ligado e montar as seções do dia escolhido. Sem React.
 */
import { diaLocal, filtrar, secoes } from './modelo';
import type { Atividade, Filtro, Recurso, Secao } from './modelo';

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
  readonly agora: Date;
}

/** Só as atividades do dia, filtradas e divididas em Agora, A seguir e Já passou. */
export const secoesDoDia = (atividades: readonly Atividade[], { dia, fuso, filtro, favoritas, agora }: Consulta): Secao[] =>
  secoes(filtrar(atividades.filter((atividade) => diaLocal(atividade.inicio, fuso) === dia), filtro, favoritas), agora);
