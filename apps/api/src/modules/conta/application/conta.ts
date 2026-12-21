/**
 * Casos de uso da conta: primeiro acesso, dados da conta, exportação,
 * exclusão e saída. Todos exigem uma sessão já autenticada.
 */
import { ErroConta, VERSAO_TERMOS, validarNomeCracha } from '../domain/regras.ts';
import { CONTEXTO } from './acesso.ts';
import type { Sessao } from './acesso.ts';
import type { DependenciasConta, Pessoa } from './portas.ts';

export interface VisaoConta {
  readonly id: string;
  readonly email: string;
  readonly nomeCracha: string | null;
  readonly primeiroAcessoPendente: boolean;
  readonly versaoTermos: string;
}

async function pessoaDaSessao(d: DependenciasConta, sessao: Sessao): Promise<Pessoa> {
  const pessoa = await d.pessoas.obter(sessao.pessoaId);
  if (!pessoa) throw new ErroConta('conta_inexistente', 'Esta conta não existe mais.');
  return pessoa;
}

const visao = (d: DependenciasConta, p: Pessoa): VisaoConta => ({
  id: p.id,
  email: d.protecao.decifrar(p.emailCifrado, CONTEXTO.email),
  nomeCracha: p.nomeCracha,
  primeiroAcessoPendente: !p.nomeCracha || !p.termosAceitos.includes(VERSAO_TERMOS),
  versaoTermos: VERSAO_TERMOS,
});

export class ObterConta {
  readonly #dependencias: DependenciasConta;
  constructor(dependencias: DependenciasConta) {
    this.#dependencias = dependencias;
  }

  async executar(sessao: Sessao): Promise<VisaoConta> {
    return visao(this.#dependencias, await pessoaDaSessao(this.#dependencias, sessao));
  }
}

export class ConcluirPrimeiroAcesso {
  readonly #dependencias: DependenciasConta;
  constructor(dependencias: DependenciasConta) {
    this.#dependencias = dependencias;
  }

  async executar(sessao: Sessao, entrada: { nomeCracha: unknown; aceitaTermos: unknown; versaoTermos: unknown }): Promise<VisaoConta> {
    const nome = validarNomeCracha(entrada.nomeCracha);
    if (entrada.aceitaTermos !== true) {
      throw new ErroConta('consentimento_obrigatorio', 'Para continuar, aceite os termos.');
    }
    if (entrada.versaoTermos !== VERSAO_TERMOS) {
      throw new ErroConta('termos_desatualizados', 'Os termos mudaram. Leia a versão nova antes de aceitar.');
    }
    await pessoaDaSessao(this.#dependencias, sessao);
    await this.#dependencias.pessoas.concluirPrimeiroAcesso(sessao.pessoaId, nome, VERSAO_TERMOS);
    await this.#dependencias.auditoria.registrar({ atorId: sessao.pessoaId, acao: 'conta.termos_aceitos', dados: { versao: VERSAO_TERMOS } });
    return visao(this.#dependencias, await pessoaDaSessao(this.#dependencias, sessao));
  }
}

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
