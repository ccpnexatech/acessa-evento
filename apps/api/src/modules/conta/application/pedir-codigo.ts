/** Pedir o código de acesso por e-mail, com limite de pedidos por janela. */
import { ErroConta, JANELA_PEDIDOS_MS, MAX_PEDIDOS_JANELA, VALIDADE_CODIGO_MS, validarEmail } from '../domain/regras.ts';
import { CONTEXTO, hashDoCodigo } from './contexto.ts';
import type { DependenciasConta } from './portas.ts';

export class PedirCodigo {
  readonly #dependencias: DependenciasConta;
  constructor(dependencias: DependenciasConta) {
    this.#dependencias = dependencias;
  }

  /** Responde igual exista ou não a conta, para não revelar quem está cadastrado. */
  async executar(entrada: { email: unknown }): Promise<{ expiraEm: Date }> {
    const email = validarEmail(entrada.email);
    const emailHash = this.#dependencias.protecao.indice(email, CONTEXTO.email);
    const agora = this.#dependencias.relogio.agora();
    const recentes = await this.#dependencias.codigos.contarDesde(emailHash, new Date(agora.getTime() - JANELA_PEDIDOS_MS));
    if (recentes >= MAX_PEDIDOS_JANELA) {
      throw new ErroConta('muitos_pedidos', 'Muitos pedidos de código. Espere alguns minutos e tente de novo.');
    }
    const codigo = this.#dependencias.aleatorio.codigoSeisDigitos(email);
    const expiraEm = new Date(agora.getTime() + VALIDADE_CODIGO_MS);
    await this.#dependencias.codigos.salvar({ emailHash, codigoHash: hashDoCodigo(this.#dependencias, email, codigo), expiraEm });
    await this.#dependencias.email.enviarCodigo(email, codigo);
    return { expiraEm };
  }
}
