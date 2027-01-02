/** O que os casos de uso da organização leem e devolvem. */

export interface OrganizacaoResumo { readonly id: string; readonly nome: string; readonly papeis: readonly string[] }
export interface EventoResumo {
  readonly id: string; readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string;
  readonly publicado: boolean; readonly demonstracao: boolean; readonly organizacaoId: string; readonly papeis: readonly string[];
  readonly tipo?: string; readonly arte?: string | null; readonly situacao?: string; readonly emConferencia?: boolean;
  readonly confirmados?: number; readonly vagas?: number;
  readonly semDia?: boolean; readonly semLugar?: boolean; readonly abre?: string | null; readonly fecha?: string | null;
}
export interface EventoDetalhe extends EventoResumo {
  readonly local: string; readonly localId: string | null; readonly descricao: string | null; readonly fuso: string;
  readonly inscricoesAbertas: boolean; readonly recursosOferecidos: readonly string[]; readonly tema: Readonly<Record<string, unknown>>;
  readonly feiraM2PorCredencial: number; readonly organizacao: string;
  /** Foto da capa e a descrição dela, juntas ou nenhuma (ADR 0045). */
  readonly capaUrl: string | null; readonly capaDescricao: string | null;
  readonly transmissao?: string | null; readonly pecas?: readonly string[]; readonly ajustes?: readonly string[];
  readonly idadeMinima?: number | null; readonly menorComResponsavel?: boolean; readonly horasCertificado?: number | null;
}
export interface ItemProntidao { readonly item: string; readonly feito: boolean; readonly quantidade: number }
export interface ConvitePendente {
  readonly id: string; readonly organizacao: string; readonly evento: string | null; readonly parceiro: string | null;
  readonly papeis: readonly string[]; readonly expiraEm: string;
}
export interface Membro {
  readonly pessoaId: string; readonly nome: string; readonly papeis: readonly string[];
  readonly cargo: string | null; readonly exibirPublico: boolean;
}
export interface ConviteSalvo {
  readonly id: string; readonly emailCifrado: Uint8Array; readonly nome?: string | null; readonly papeis: readonly string[]; readonly expiraEm: string;
  readonly situacao: 'aguardando' | 'aceito' | 'cancelado' | 'vencido';
}
export interface NovoConvite {
  readonly organizacaoId: string; readonly eventoId: string | null; readonly parceiroEventoId?: string | null;
  readonly emailCifrado: Uint8Array; readonly emailHash: Uint8Array; readonly nome?: string | null; readonly papeis: readonly string[];
}
