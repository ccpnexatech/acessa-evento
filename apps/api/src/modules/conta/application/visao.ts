/** A conta como a pessoa a vê, lida a partir da sessão. */
import { ErroConta, VERSAO_TERMOS } from '../domain/regras.ts';
import type { Sessao } from './autenticar.ts';
import { CONTEXTO } from './contexto.ts';
import type { DependenciasConta, Pessoa } from './portas.ts';

export interface VisaoConta {
  readonly id: string;
  readonly email: string;
  readonly nomeCracha: string | null;
  readonly primeiroAcessoPendente: boolean;
  readonly versaoTermos: string;
}

export async function pessoaDaSessao(dependencias: DependenciasConta, sessao: Sessao): Promise<Pessoa> {
  const pessoa = await dependencias.pessoas.obter(sessao.pessoaId);
  if (!pessoa) throw new ErroConta('conta_inexistente', 'Esta conta não existe mais.');
  return pessoa;
}

export const visao = (dependencias: DependenciasConta, pessoa: Pessoa): VisaoConta => ({
  id: pessoa.id,
  email: dependencias.protecao.decifrar(pessoa.emailCifrado, CONTEXTO.email),
  nomeCracha: pessoa.nomeCracha,
  primeiroAcessoPendente: !pessoa.nomeCracha || !pessoa.termosAceitos.includes(VERSAO_TERMOS),
  versaoTermos: VERSAO_TERMOS,
});
