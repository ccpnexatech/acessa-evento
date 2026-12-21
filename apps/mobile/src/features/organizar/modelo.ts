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
  readonly local: string;
  readonly recursos: readonly RecursoEvento[];
  /** Separados por vírgula, como a pessoa digita. */
  readonly termos: string;
  readonly descricao: string;
  /** Foto da capa (opcional): endereço https e o que ela mostra, sempre juntos (ADR 0045). */
  readonly capaUrl: string;
  readonly capaDescricao: string;
}

export const RASCUNHO_VAZIO: RascunhoEvento = {
  organizacaoId: null, nomeOrganizacao: '', nome: '', tipo: null, inicio: '', fim: '', local: '', recursos: [], termos: '', descricao: '',
  capaUrl: '', capaDescricao: '',
};

/** Só quem é dono ou admin cria evento na organização. */
export const podeCriarEm = (organizacao: OrganizacaoMinha): boolean => organizacao.papeis.some((papel) => papel === 'dono' || papel === 'admin');
