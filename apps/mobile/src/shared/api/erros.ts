/** Os erros do cliente HTTP: um ErroApi com código estável e mensagem pronta para mostrar à pessoa. */
export class ErroApi extends Error {
  readonly status: number;
  readonly codigo: string;

  constructor(status: number, codigo: string, mensagem: string) {
    super(mensagem);
    this.name = 'ErroApi';
    this.status = status;
    this.codigo = codigo;
  }
}

/** O pedido nem chegou ao servidor (sem internet, DNS, tempo esgotado). */
export const semRede = (erro: unknown): boolean => erro instanceof ErroApi && erro.status === 0;

/**
 * Falha que passa sozinha: sem rede, servidor fora (5xx) ou pedidos demais (429). Quem tem fila
 * offline guarda o pedido e tenta de novo; qualquer outro erro é definitivo.
 */
export const falhaTemporaria = (erro: unknown): boolean => semRede(erro) || (erro instanceof ErroApi && (erro.status === 429 || erro.status >= 500));

export const erroSemConexao = (): ErroApi =>
  new ErroApi(0, 'sem_conexao', 'Não foi possível falar com o servidor. Confira a internet e tente de novo.');

/** O problema que a API devolve (RFC 9457); 5xx mostra uma mensagem nossa, nunca o detalhe do servidor. */
export function erroDaResposta(status: number, dados: unknown): ErroApi {
  const problema = (dados ?? {}) as { codigo?: unknown; titulo?: unknown };
  const codigo = typeof problema.codigo === 'string' ? problema.codigo : 'erro_desconhecido';
  const podeMostrar = typeof problema.titulo === 'string' && status < 500;
  return new ErroApi(status, codigo, podeMostrar ? String(problema.titulo) : 'Algo deu errado do nosso lado. Tente de novo em instantes.');
}

/** Corpo JSON da resposta; vazio ou inválido vira undefined. 304 não tem corpo. */
export async function corpoDaResposta(resposta: Response): Promise<unknown> {
  const texto = resposta.status === 304 ? '' : await resposta.text();
  try {
    return texto ? JSON.parse(texto) : undefined;
  } catch {
    return undefined;
  }
}
