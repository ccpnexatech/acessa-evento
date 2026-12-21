/**
 * Filtros da agenda como regras puras: busca, recursos e favoritas, as seções
 * Agora, A seguir e Já passou, e as do dia escolhido. Sem React.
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

export interface Secao {
  readonly titulo: 'Agora' | 'A seguir' | 'Já passou';
  readonly atividades: readonly Atividade[];
}

/** Agora (em andamento), A seguir e Já passou, nessa ordem; seções vazias somem. */
export function secoes(atividades: readonly Atividade[], agora: Date): Secao[] {
  const agoraMs = agora.getTime();
  const grupos: Record<Secao['titulo'], Atividade[]> = { Agora: [], 'A seguir': [], 'Já passou': [] };
  for (const atividade of atividades) {
    const inicio = new Date(atividade.inicio).getTime();
    const fim = new Date(atividade.fim).getTime();
    grupos[agoraMs >= fim ? 'Já passou' : agoraMs >= inicio ? 'Agora' : 'A seguir'].push(atividade);
  }
  return (['Agora', 'A seguir', 'Já passou'] as const).filter((chave) => grupos[chave].length).map((titulo) => ({ titulo, atividades: grupos[titulo] }));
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
  readonly agora: Date;
}

/** Só as atividades do dia, filtradas e divididas em Agora, A seguir e Já passou. */
export const secoesDoDia = (atividades: readonly Atividade[], { dia, fuso, filtro, favoritas, agora }: Consulta): Secao[] =>
  secoes(filtrar(atividades.filter((atividade) => diaLocal(atividade.inicio, fuso) === dia), filtro, favoritas), agora);
