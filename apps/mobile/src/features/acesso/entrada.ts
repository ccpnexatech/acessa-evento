/** Os passos do acesso que falam com a API e guardam a sessão, sem React. */
import type { ApiAcesso, Conta } from '../../shared/sessao/api';
import type { ArmazenamentoSessao } from '../../shared/sessao/armazenamento';
import { VERSAO_TERMOS } from '../../shared/termos/textos';

/** Troca o código pelo token, guarda a sessão e devolve a conta (que pode pedir o primeiro acesso). */
export async function entrarComCodigo(api: ApiAcesso, sessao: ArmazenamentoSessao, email: string, codigo: string): Promise<Conta> {
  const entrada = await api.entrar(email, codigo);
  await sessao.guardar(entrada.token);
  return api.obterConta();
}

/** Conclui o primeiro acesso com o nome do crachá e o aceite da versão atual dos termos. */
export const concluirPrimeiroAcesso = (api: ApiAcesso, dados: { readonly nomeCracha: string; readonly aceitaTermos: boolean }): Promise<Conta> =>
  api.concluirPrimeiroAcesso({ ...dados, versaoTermos: VERSAO_TERMOS });
