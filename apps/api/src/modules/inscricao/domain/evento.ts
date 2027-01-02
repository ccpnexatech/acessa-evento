/** O evento como a vitrine e a página de inscrição mostram. */
import type { TipoIngresso } from './tipo-ingresso.ts';
import type { RecursoEvento, TipoEvento } from './vocabulario.ts';

export interface FiltrosEventos {
  readonly recurso: RecursoEvento | null;
  readonly tipo: TipoEvento | null;
  /** Texto livre, sem acento e caixa; procura no nome, no local e nos termos. */
  readonly busca: string | null;
}

export interface ResumoEvento {
  readonly id: string;
  readonly slug: string;
  readonly nome: string;
  readonly inicio: string;
  readonly fim: string;
  readonly local: string;
  readonly recursosOferecidos: readonly RecursoEvento[];
  readonly inscricoesAbertas: boolean;
  readonly tipo: TipoEvento;
  readonly termos: readonly string[];
  /** Foto da capa (https) e o que ela mostra; as duas vêm juntas ou nenhuma (ADR 0045). */
  readonly capaUrl: string | null;
  readonly capaDescricao: string | null;
  /** Nome da arte do ingresso; o app desenha. Nula usa a arte do tipo do evento (ADR 0056). */
  readonly arte?: string | null;
  readonly situacao?: 'confirmado' | 'adiado' | 'cancelado';
  readonly inicioAnterior?: string | null;
  readonly menorPrecoCentavos?: number | null;
  readonly esgotado?: boolean;
  /** "19:00", no fuso do evento: a escrita por quem organiza ou a da programação (ADR 0058). */
  readonly abre?: string | null;
  readonly fecha?: string | null;
  readonly descricao?: string | null;
}

export interface DetalheEvento extends ResumoEvento {
  /** Quem organiza; nulo só se o evento não é visível. */
  readonly organizacao: string | null;
  /** Mesa organizadora: só quem a equipe marcou para aparecer, com o nome do crachá. */
  readonly mesa: readonly { readonly nome: string; readonly cargo: string | null }[];
  readonly fuso: string;
  readonly situacaoMotivo?: string | null;
  readonly endereco?: string | null;
  readonly portao?: string | null;
  /** Como é cada recurso oferecido: "Em todas as sessões". */
  readonly detalhes?: Readonly<Record<RecursoEvento, string | null>>;
  readonly idadeMinima?: number | null;
  readonly menorComResponsavel?: boolean;
  readonly patrocinadores?: readonly { readonly nome: string; readonly nivel: 'principal' | 'apoio'; readonly site: string | null }[];
  readonly expositores?: readonly { readonly nome: string; readonly estande: string | null }[];
  readonly percursos?: readonly { readonly nome: string; readonly largada: string; readonly chegada: string | null; readonly caminho: string }[];
  readonly retiradas?: readonly { readonly lugar: string; readonly quando: string; readonly semDegraus: boolean }[];
  readonly tipos: readonly TipoIngresso[];
  /** Algumas atividades para a página do evento; a agenda completa fica em /agenda. */
  readonly destaques: readonly { readonly titulo: string; readonly inicio: string; readonly sala?: string | null }[];
}
