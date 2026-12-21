/** Entrar com o código: a conta nasce no primeiro login, e a sessão começa. */
import { VALIDADE_SESSAO_MS, VERSAO_TERMOS, validarCodigo, validarEmail } from '../domain/regras.ts';
import { conferirCodigo } from './conferir-codigo.ts';
import { CONTEXTO } from './contexto.ts';
import type { DependenciasConta } from './portas.ts';

export interface ResultadoEntrada {
  readonly token: string;
  readonly expiraEm: Date;
  /** true quando falta confirmar o nome do crachá e aceitar os termos vigentes. */
  readonly primeiroAcesso: boolean;
}

async function pessoaDoEmail(dependencias: DependenciasConta, email: string, emailHash: Uint8Array): Promise<string> {
  const existente = await dependencias.pessoas.idPorEmailHash(emailHash);
  if (existente) return existente;
  const pessoaId = dependencias.aleatorio.uuid();
  await dependencias.pessoas.criar({ id: pessoaId, emailCifrado: dependencias.protecao.cifrar(email, CONTEXTO.email), emailHash });
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'conta.criada' });
  return pessoaId;
}

export class Entrar {
  readonly #dependencias: DependenciasConta;
  constructor(dependencias: DependenciasConta) {
    this.#dependencias = dependencias;
  }

  async executar(entrada: { email: unknown; codigo: unknown }, ip?: string): Promise<ResultadoEntrada> {
    const email = validarEmail(entrada.email);
    const codigo = validarCodigo(entrada.codigo);
    const dependencias = this.#dependencias;
    const emailHash = dependencias.protecao.indice(email, CONTEXTO.email);
    const agora = dependencias.relogio.agora();
    await conferirCodigo(dependencias, { email, emailHash, codigo, agora });
    const pessoaId = await pessoaDoEmail(dependencias, email, emailHash);

    const token = dependencias.aleatorio.token();
    const expiraEm = new Date(agora.getTime() + VALIDADE_SESSAO_MS);
    await dependencias.sessoes.criar({ pessoaId, tokenHash: dependencias.protecao.indice(token, CONTEXTO.token), expiraEm });
    if (ip) await dependencias.registros?.registrar({ pessoaId, ip, evento: 'entrada' });

    const pessoa = await dependencias.pessoas.obter(pessoaId);
    const primeiroAcesso = !pessoa?.nomeCracha || !pessoa.termosAceitos.includes(VERSAO_TERMOS);
    return { token, expiraEm, primeiroAcesso };
  }
}
