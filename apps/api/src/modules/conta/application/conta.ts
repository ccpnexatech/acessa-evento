/**
 * Casos de uso da conta: primeiro acesso, dados da conta, exportação,
 * exclusão e saída. Todos exigem uma sessão já autenticada.
 */
import { ErroConta, VERSAO_TERMOS, validarNomeCracha } from '../domain/regras.ts';
import type { Sessao } from './autenticar.ts';
import type { DependenciasConta } from './portas.ts';
import { pessoaDaSessao, visao } from './visao.ts';
import type { VisaoConta } from './visao.ts';

export { ExcluirConta, ExportarConta, Sair } from './dados-da-conta.ts';
export type { VisaoConta } from './visao.ts';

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
