/** O que criar um evento pede à API. */
import type { RecursoEvento, TipoEvento } from '../../shared/vitrine/vocabulario';
import type { OrganizacaoMinha } from './modelo';

export interface NovoEvento {
  readonly nome: string;
  readonly slug: string;
  readonly inicio: string;
  readonly fim: string;
  readonly local: string;
  readonly abre?: string;
  readonly fecha?: string;
  readonly tipo: TipoEvento;
  readonly termos: readonly string[];
}

/** O que "Montar meu evento" usa. */
export interface ApiMontar {
  organizacoes(): Promise<OrganizacaoMinha[]>;
  criarOrganizacao(nome: string): Promise<string>;
  /** Cria em rascunho. Se o endereço já existir, tenta uma vez com um final diferente. */
  criarEvento(organizacaoId: string, evento: NovoEvento): Promise<string>;
  completar(slug: string, dados: { recursosOferecidos: readonly RecursoEvento[] }): Promise<void>;
  /** A entrada de graça, com quantas pessoas cabem. */
  criarVagas(slug: string, vagas: number): Promise<void>;
}
