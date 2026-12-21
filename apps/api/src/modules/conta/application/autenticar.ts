/** Autenticar o token da sessão e deixar o registro de uso do Marco Civil. */
import { ErroConta } from '../domain/regras.ts';
import { CONTEXTO } from './contexto.ts';
import type { DependenciasConta } from './portas.ts';

export interface Sessao {
  readonly pessoaId: string;
  readonly sessaoId: string;
}

export class Autenticar {
  readonly #dependencias: DependenciasConta;
  constructor(dependencias: DependenciasConta) {
    this.#dependencias = dependencias;
  }

  /** Com o IP, deixa o registro de uso do Marco Civil (o adaptador grava um por pessoa, IP e dia). */
  async executar(token: string | undefined, ip?: string): Promise<Sessao> {
    if (!token || token.length < 32 || token.length > 128) {
      throw new ErroConta('sessao_invalida', 'Entre de novo para continuar.');
    }
    const sessao = await this.#dependencias.sessoes.validar(this.#dependencias.protecao.indice(token, CONTEXTO.token));
    if (!sessao) throw new ErroConta('sessao_invalida', 'Entre de novo para continuar.');
    if (ip) await this.#dependencias.registros?.registrar({ pessoaId: sessao.pessoaId, ip, evento: 'uso' });
    return sessao;
  }
}
