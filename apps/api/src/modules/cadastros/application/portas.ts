/** O que o caso de uso dos cadastros pede de fora: o repositório e a auditoria. */
import type { Auditoria } from '../../../shared/dominio/erro.ts';
import type { Valores } from '../domain/campos.ts';
import type { NomeCadastro } from '../domain/catalogo.ts';

export type Registro = Readonly<Record<string, unknown>> & { readonly id: string };

export interface RepositorioCadastros {
  /** Id do evento (pelo slug) ou da organização, se a pessoa consegue vê-lo. */
  escopo(pessoaId: string, tipo: 'evento' | 'organizacao', referencia: string): Promise<string | null>;
  listar(pessoaId: string, nome: NomeCadastro, escopoId: string): Promise<Registro[]>;
  criar(pessoaId: string, nome: NomeCadastro, escopoId: string, valores: Valores): Promise<Registro>;
  alterar(pessoaId: string, nome: NomeCadastro, escopoId: string, id: string, valores: Valores): Promise<Registro | null>;
  apagar(pessoaId: string, nome: NomeCadastro, escopoId: string, id: string): Promise<boolean>;
}

export interface DependenciasCadastros {
  readonly repositorio: RepositorioCadastros;
  readonly auditoria: Auditoria;
}
