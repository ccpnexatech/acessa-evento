/** Tipos da inscrição (feature 02), iguais aos da API. Pedidos e motivos de meia em `vocabularioDaInscricao.ts`. */
import type { SituacaoDoEvento } from '../../shared/evento/bilhete';
import type { RecursoOferecido, TipoEvento } from '../../shared/vitrine/vocabulario';

export { FILTROS_RECURSO, NOME_TIPO_EVENTO, TIPOS_EVENTO, iconeDoTipo } from '../../shared/vitrine/vocabulario';
export type { RecursoEvento, RecursoOferecido, TipoEvento } from '../../shared/vitrine/vocabulario';

export interface ResumoEvento {
  readonly id: string;
  readonly slug: string;
  readonly nome: string;
  readonly inicio: string;
  readonly fim: string;
  readonly local: string;
  readonly recursosOferecidos: readonly RecursoOferecido[];
  readonly inscricoesAbertas: boolean;
  /** Ausentes numa API antiga: o cartão mostra só o resto. */
  readonly tipo?: TipoEvento;
  readonly termos?: readonly string[];
  /** Foto da capa e o que ela mostra; vêm juntas ou nenhuma (ADR 0045). */
  readonly capaUrl?: string | null;
  readonly capaDescricao?: string | null;
  /** A arte do ingresso e o que mudou no evento (ADR 0056). Ausentes numa API antiga. */
  readonly arte?: string | null;
  readonly situacao?: SituacaoDoEvento;
  readonly inicioAnterior?: string | null;
  readonly menorPrecoCentavos?: number | null;
  readonly esgotado?: boolean;
  /** "19:00", no fuso do evento (ADR 0058). */
  readonly abre?: string | null;
  readonly fecha?: string | null;
  readonly descricao?: string | null;
}

/** A capa só aparece com descrição: quem não enxerga ouve o que a foto mostra. */
export function capaDoEvento(evento: Pick<ResumoEvento, 'capaUrl' | 'capaDescricao'>): { uri: string; descricao: string } | null {
  return evento.capaUrl && evento.capaDescricao ? { uri: evento.capaUrl, descricao: evento.capaDescricao } : null;
}

/** Situação do evento hoje, para o selo do cartão: "Acontecendo agora", "Hoje" ou nada. */
export function situacao(evento: Pick<ResumoEvento, 'inicio' | 'fim'>, hoje: string): 'agora' | 'encerrado' | 'futuro' {
  if (evento.fim < hoje) return 'encerrado';
  if (evento.inicio <= hoje) return 'agora';
  return 'futuro';
}

export type { DetalheEvento, TipoIngresso } from './detalheDoEvento';
export type { Ingresso } from './ingresso';
