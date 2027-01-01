/** O evento aberto: o resumo da lista mais descrição, ingressos, programação e as peças que ele tem. */
import type { RecursoEvento, ResumoEvento } from './modelo';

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
  readonly endereco?: string | null;
  readonly portao?: string | null;
  /** Como é cada recurso: "Em todas as sessões" (ADR 0058). */
  readonly detalhes?: Readonly<Record<RecursoEvento, string | null>>;
  readonly fuso: string;
  readonly tipos: readonly TipoIngresso[];
  readonly destaques: readonly { readonly titulo: string; readonly inicio: string; readonly sala?: string | null }[];
  /** Quem organiza e quem responde por ele (A3 do design). Ausentes numa API antiga. */
  readonly organizacao?: string | null;
  readonly situacaoMotivo?: string | null;
  readonly idadeMinima?: number | null;
  readonly menorComResponsavel?: boolean;
  readonly percursos?: readonly { readonly nome: string; readonly largada: string; readonly chegada: string | null; readonly caminho: string }[];
  readonly retiradas?: readonly { readonly lugar: string; readonly quando: string; readonly semDegraus: boolean }[];
  readonly patrocinadores?: readonly { readonly nome: string; readonly nivel: string; readonly site: string | null }[];
  readonly mesa?: readonly { readonly nome: string; readonly cargo: string | null }[];
}
