/**
 * Caso de uso único dos cadastros simples (ADR 0029): valida pelo catálogo,
 * delega ao repositório (onde a RLS decide a permissão) e audita a escrita.
 */
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import { validarCampos } from '../domain/campos.ts';
import { cadastro } from '../domain/catalogo.ts';
import type { NomeCadastro } from '../domain/catalogo.ts';
import { auditarEscrita } from './auditar.ts';
import { exigirOperacao, resolverEscopo } from './escopo.ts';
import type { Escrita } from './auditar.ts';
import type { DependenciasCadastros, Registro } from './portas.ts';

export type { DependenciasCadastros, Registro, RepositorioCadastros } from './portas.ts';

const SEM_ACESSO = 'Não encontrado, ou você não tem permissão para alterar.';

export class CadastrosServico {
  readonly #dependencias: DependenciasCadastros;

  constructor(dependencias: DependenciasCadastros) {
    this.#dependencias = dependencias;
  }

  #escopo(pessoaId: string, nome: NomeCadastro, referencia: string): Promise<string> {
    return resolverEscopo(this.#dependencias.repositorio, pessoaId, nome, referencia);
  }

  #auditar(escrita: Escrita): Promise<void> {
    return auditarEscrita(this.#dependencias.auditoria, escrita);
  }

  async listar(pessoaId: string, nome: NomeCadastro, referencia: string): Promise<Registro[]> {
    return this.#dependencias.repositorio.listar(pessoaId, nome, await this.#escopo(pessoaId, nome, referencia));
  }

  async criar(pessoaId: string, nome: NomeCadastro, referencia: string, corpo: unknown): Promise<Registro> {
    const valores = validarCampos(cadastro(nome).campos, corpo, 'criar');
    const escopoId = await this.#escopo(pessoaId, nome, referencia);
    const registro = await this.#dependencias.repositorio.criar(pessoaId, nome, escopoId, valores);
    await this.#auditar({ atorId: pessoaId, nome, operacao: 'criar', escopoId, id: registro.id });
    return registro;
  }

  async alterar(pessoaId: string, nome: NomeCadastro, referencia: string, id: string, corpo: unknown): Promise<Registro> {
    exigirOperacao(nome, 'alterar');
    const valores = validarCampos(cadastro(nome).campos, corpo, 'alterar');
    const escopoId = await this.#escopo(pessoaId, nome, referencia);
    const registro = await this.#dependencias.repositorio.alterar(pessoaId, nome, escopoId, exigirUuid(id, 'Registro'), valores);
    if (!registro) throw new ErroDominio('nao_encontrado', SEM_ACESSO);
    await this.#auditar({ atorId: pessoaId, nome, operacao: 'alterar', escopoId, id: registro.id, campos: Object.keys(valores) });
    return registro;
  }

  async apagar(pessoaId: string, nome: NomeCadastro, referencia: string, id: string): Promise<void> {
    exigirOperacao(nome, 'apagar');
    const escopoId = await this.#escopo(pessoaId, nome, referencia);
    const idConferido = exigirUuid(id, 'Registro');
    if (!(await this.#dependencias.repositorio.apagar(pessoaId, nome, escopoId, idConferido))) throw new ErroDominio('nao_encontrado', SEM_ACESSO);
    await this.#auditar({ atorId: pessoaId, nome, operacao: 'apagar', escopoId, id: idConferido });
  }
}
