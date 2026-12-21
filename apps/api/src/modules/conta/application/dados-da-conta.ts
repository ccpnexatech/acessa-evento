/** Exportar e excluir os dados da conta (LGPD), e sair. */
import type { Sessao } from './autenticar.ts';
import type { DependenciasConta } from './portas.ts';
import { pessoaDaSessao, visao } from './visao.ts';

export class ExportarConta {
  readonly #dependencias: DependenciasConta;
  constructor(dependencias: DependenciasConta) {
    this.#dependencias = dependencias;
  }

  async executar(sessao: Sessao): Promise<Record<string, unknown>> {
    const pessoa = await pessoaDaSessao(this.#dependencias, sessao);
    const dados = await this.#dependencias.pessoas.dadosParaExportar(sessao.pessoaId);
    await this.#dependencias.auditoria.registrar({ atorId: sessao.pessoaId, acao: 'conta.exportada' });
    return {
      geradoEm: this.#dependencias.relogio.agora().toISOString(),
      conta: visao(this.#dependencias, pessoa),
      ...dados,
    };
  }
}

export class ExcluirConta {
  readonly #dependencias: DependenciasConta;
  constructor(dependencias: DependenciasConta) {
    this.#dependencias = dependencias;
  }

  /** Apaga a pessoa e, em cascata, sessões, consentimentos e vínculos. A auditoria guarda só o id. */
  async executar(sessao: Sessao): Promise<void> {
    await pessoaDaSessao(this.#dependencias, sessao);
    await this.#dependencias.auditoria.registrar({ atorId: sessao.pessoaId, acao: 'conta.excluida' });
    await this.#dependencias.pessoas.excluir(sessao.pessoaId);
  }
}

export class Sair {
  readonly #dependencias: DependenciasConta;
  constructor(dependencias: DependenciasConta) {
    this.#dependencias = dependencias;
  }

  async executar(sessao: Sessao): Promise<void> {
    await this.#dependencias.sessoes.revogar(sessao.pessoaId, sessao.sessaoId);
  }
}
