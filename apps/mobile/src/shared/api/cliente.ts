/**
 * Cliente HTTP mínimo sobre o fetch nativo. Qualquer falha vira um ErroApi
 * (erros.ts), com código estável e mensagem pronta para mostrar à pessoa.
 */
import { corpoDaResposta, erroDaResposta, erroSemConexao } from './erros';

import type { ClienteApi, Metodo, Requisitor } from './tipos';

export { ErroApi, falhaTemporaria, semRede } from './erros';
export type { ClienteApi, Metodo, Requisitor, RespostaHttp } from './tipos';

export interface OpcoesCliente {
  readonly baseUrl: string;
  readonly obterToken?: () => Promise<string | null>;
  readonly fetch?: typeof fetch;
  readonly tempoLimiteMs?: number;
}

export function criarRequisitor(configuracao: OpcoesCliente): Requisitor {
  const chamar = configuracao.fetch ?? fetch;
  return async <T>(metodo: Metodo, caminho: string, opcoes: { corpo?: unknown; cabecalhos?: Record<string, string> } = {}) => {
    const { corpo, cabecalhos = {} } = opcoes;
    const token = configuracao.obterToken ? await configuracao.obterToken() : null;
    const controle = new AbortController();
    const timer = setTimeout(() => controle.abort(), configuracao.tempoLimiteMs ?? 15_000);
    let resposta: Response;
    try {
      resposta = await chamar(`${configuracao.baseUrl}${caminho}`, {
        method: metodo,
        headers: {
          accept: 'application/json',
          ...(corpo !== undefined ? { 'content-type': 'application/json' } : {}),
          ...(token ? { authorization: `Bearer ${token}` } : {}),
          ...cabecalhos,
        },
        ...(corpo !== undefined ? { body: JSON.stringify(corpo) } : {}),
        signal: controle.signal,
      });
    } catch {
      throw erroSemConexao();
    } finally {
      clearTimeout(timer);
    }

    const dados = await corpoDaResposta(resposta);
    if (!resposta.ok && resposta.status !== 304) throw erroDaResposta(resposta.status, dados);
    return { status: resposta.status, dados: dados as T | undefined, etag: resposta.headers.get('etag') };
  };
}

export function criarClienteApi(opcoes: OpcoesCliente): ClienteApi {
  const requisitar = criarRequisitor(opcoes);
  return async <T>(metodo: Metodo, caminho: string, corpo?: unknown): Promise<T> =>
    (await requisitar<T>(metodo, caminho, corpo === undefined ? {} : { corpo })).dados as T;
}
