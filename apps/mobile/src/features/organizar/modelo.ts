/** Tipos de "Montar meu evento" (G1 do design): o rascunho e quem pode criar. */
import type { RecursoEvento, TipoEvento } from '../../shared/vitrine/vocabulario';

export interface OrganizacaoMinha { readonly id: string; readonly nome: string; readonly papeis: readonly string[] }

export interface RascunhoEvento {
  readonly organizacaoId: string | null;
  readonly nomeOrganizacao: string;
  readonly nome: string;
  readonly tipo: TipoEvento | null;
  /** Como a pessoa digita: DD/MM/AAAA. */
  readonly inicio: string;
  readonly fim: string;
  /** "9h" ou "9h30", como a pessoa escreve. */
  readonly abre: string;
  readonly fecha: string;
  readonly local: string;
  readonly recursos: readonly RecursoEvento[];
  /** Só dígitos, como a pessoa digita. */
  readonly vagas: string;
}

export const RASCUNHO_VAZIO: RascunhoEvento = {
  organizacaoId: null, nomeOrganizacao: '', nome: '', tipo: null, inicio: '', fim: '', abre: '', fecha: '', local: '', recursos: [], vagas: '',
};

/** Só quem é dono ou admin cria evento na organização. */
export const podeCriarEm = (organizacao: OrganizacaoMinha): boolean => organizacao.papeis.some((papel) => papel === 'dono' || papel === 'admin');
