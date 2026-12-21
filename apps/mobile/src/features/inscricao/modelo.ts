/** Tipos da inscrição (feature 02), iguais aos da API. Pedidos e motivos de meia em `vocabularioDaInscricao.ts`. */
import type { RecursoEvento, TipoEvento } from '../../shared/vitrine/vocabulario';

export { FILTROS_RECURSO, NOME_TIPO_EVENTO, TIPOS_EVENTO, iconeDoTipo } from '../../shared/vitrine/vocabulario';
export type { RecursoEvento, TipoEvento } from '../../shared/vitrine/vocabulario';

export interface ResumoEvento {
  readonly id: string;
  readonly slug: string;
  readonly nome: string;
  readonly inicio: string;
  readonly fim: string;
  readonly local: string;
  readonly recursosOferecidos: readonly RecursoEvento[];
  readonly inscricoesAbertas: boolean;
  /** Ausentes numa API antiga: o cartão mostra só o resto. */
  readonly tipo?: TipoEvento;
  readonly termos?: readonly string[];
  /** Foto da capa e o que ela mostra; vêm juntas ou nenhuma (ADR 0045). */
  readonly capaUrl?: string | null;
  readonly capaDescricao?: string | null;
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

export interface TipoIngresso {
  readonly id: string;
  readonly nome: string;
  readonly descricao: string | null;
  readonly precoCentavos: number;
  readonly esgotado: boolean;
  /** Ausente nos eventos da v1.0.0: vale como inteira (ADR 0027). */
  readonly modalidade?: 'inteira' | 'meia' | 'acompanhante' | 'cortesia';
}

export interface DetalheEvento extends ResumoEvento {
  readonly descricao: string | null;
  readonly fuso: string;
  readonly tipos: readonly TipoIngresso[];
  readonly destaques: readonly { readonly titulo: string; readonly inicio: string }[];
  /** Quem organiza e quem responde por ele (A3 do design). Ausentes numa API antiga. */
  readonly organizacao?: string | null;
  readonly mesa?: readonly { readonly nome: string; readonly cargo: string | null }[];
}

export interface Ingresso {
  readonly id: string;
  readonly evento: { readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string; readonly local: string };
  readonly tipo: string;
  /** Nome do crachá; null enquanto o primeiro acesso não foi concluído. */
  readonly nome: string | null;
  readonly emitidoEm: string;
  /** Token assinado (ADR 0006): o QR vale sem internet. */
  readonly qr: string;
  /** Primeiro check-in, quando já entrou. */
  readonly checkin: { readonly em: string; readonly portao: string } | null;
}
