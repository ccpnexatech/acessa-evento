/**
 * Casos de uso do acesso sem senha: pedir código, entrar e autenticar.
 * Cadastro = primeiro login (a conta nasce quando o código confere).
 */
import {
  ErroConta,
  JANELA_PEDIDOS_MS,
  MAX_PEDIDOS_JANELA,
  MAX_TENTATIVAS_CODIGO,
  VALIDADE_CODIGO_MS,
  VALIDADE_SESSAO_MS,
  VERSAO_TERMOS,
  iguaisEmTempoConstante,
  validarCodigo,
  validarEmail,
} from '../domain/regras.ts';
import type { DependenciasConta } from './portas.ts';

export const CONTEXTO = {
  email: 'pessoa.email',
  codigo: 'codigo_acesso',
  token: 'sessao.token',
} as const;

const hashDoCodigo = (d: DependenciasConta, email: string, codigo: string): Uint8Array =>
  d.protecao.indice(`${email}|${codigo}`, CONTEXTO.codigo);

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
    const codigo = this.#dependencias.aleatorio.codigoSeisDigitos();
    const expiraEm = new Date(agora.getTime() + VALIDADE_CODIGO_MS);
    await this.#dependencias.codigos.salvar({ emailHash, codigoHash: hashDoCodigo(this.#dependencias, email, codigo), expiraEm });
    await this.#dependencias.email.enviarCodigo(email, codigo);
    return { expiraEm };
  }
}

export interface ResultadoEntrada {
  readonly token: string;
  readonly expiraEm: Date;
  /** true quando falta confirmar o nome do crachá e aceitar os termos vigentes. */
  readonly primeiroAcesso: boolean;
}

export class Entrar {
  readonly #dependencias: DependenciasConta;
  constructor(dependencias: DependenciasConta) {
    this.#dependencias = dependencias;
  }

  async executar(entrada: { email: unknown; codigo: unknown }, ip?: string): Promise<ResultadoEntrada> {
    const email = validarEmail(entrada.email);
    const codigo = validarCodigo(entrada.codigo);
    const d = this.#dependencias;
    const emailHash = d.protecao.indice(email, CONTEXTO.email);
    const agora = d.relogio.agora();

    const ativo = await d.codigos.ultimoNaoUsado(emailHash);
    if (!ativo || ativo.expiraEm <= agora) {
      throw new ErroConta('codigo_vencido', 'Este código venceu. Toque em "Enviar outro código".');
    }
    if (ativo.tentativas >= MAX_TENTATIVAS_CODIGO) {
      throw new ErroConta('codigo_bloqueado', 'Muitas tentativas. Peça um novo código daqui a 10 minutos.');
    }
    if (!iguaisEmTempoConstante(ativo.codigoHash, hashDoCodigo(d, email, codigo))) {
      const total = await d.codigos.registrarErro(ativo.id);
      if (total >= MAX_TENTATIVAS_CODIGO) {
        await d.auditoria.registrar({ atorId: null, acao: 'acesso.codigo_bloqueado', dados: { tentativas: total } });
        throw new ErroConta('codigo_bloqueado', 'Muitas tentativas. Peça um novo código daqui a 10 minutos.');
      }
      throw new ErroConta('codigo_invalido', 'Código inválido. Confira os 6 números do e-mail.');
    }
    await d.codigos.marcarUsado(ativo.id);

    let pessoaId = await d.pessoas.idPorEmailHash(emailHash);
    if (!pessoaId) {
      pessoaId = d.aleatorio.uuid();
      await d.pessoas.criar({ id: pessoaId, emailCifrado: d.protecao.cifrar(email, CONTEXTO.email), emailHash });
      await d.auditoria.registrar({ atorId: pessoaId, acao: 'conta.criada' });
    }

    const token = d.aleatorio.token();
    const expiraEm = new Date(agora.getTime() + VALIDADE_SESSAO_MS);
    await d.sessoes.criar({ pessoaId, tokenHash: d.protecao.indice(token, CONTEXTO.token), expiraEm });
    if (ip) await d.registros?.registrar({ pessoaId, ip, evento: 'entrada' });

    const pessoa = await d.pessoas.obter(pessoaId);
    const primeiroAcesso = !pessoa?.nomeCracha || !pessoa.termosAceitos.includes(VERSAO_TERMOS);
    return { token, expiraEm, primeiroAcesso };
  }
}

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
