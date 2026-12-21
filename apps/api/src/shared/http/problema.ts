/** Erros no formato Problem Details (RFC 9457). O inesperado vira 500 com mensagem nossa e vai para o log. */
import type { Logger } from '../logger.ts';
import { ErroHttp } from './tipos.ts';
import type { Resposta } from './tipos.ts';

export function problema(erro: unknown, id: string, logger: Logger): Resposta {
  if (erro instanceof ErroHttp) {
    return { status: erro.status, corpo: { titulo: erro.message, status: erro.status, codigo: erro.codigo, idRequisicao: id } };
  }
  logger.log('error', 'erro_inesperado', { id, erro: erro instanceof Error ? erro.stack : String(erro) });
  return {
    status: 500,
    corpo: { titulo: 'Algo deu errado do nosso lado. Tente de novo em instantes.', status: 500, codigo: 'erro_interno', idRequisicao: id },
  };
}
