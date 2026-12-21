/** ErroConta para status HTTP estáveis, e o corpo lido como objeto. */
import { ErroHttp } from '../../../../shared/http/tipos.ts';
import type { Requisicao, Resposta } from '../../../../shared/http/tipos.ts';
import { ErroConta } from '../../domain/regras.ts';
import type { CodigoErroConta } from '../../domain/regras.ts';

const STATUS: Readonly<Record<CodigoErroConta, number>> = {
  email_invalido: 422,
  nome_invalido: 422,
  codigo_invalido: 422,
  consentimento_obrigatorio: 422,
  codigo_vencido: 410,
  termos_desatualizados: 409,
  muitos_pedidos: 429,
  codigo_bloqueado: 429,
  sessao_invalida: 401,
  conta_inexistente: 404,
};

export const campos = (corpo: unknown): Record<string, unknown> =>
  typeof corpo === 'object' && corpo !== null && !Array.isArray(corpo) ? (corpo as Record<string, unknown>) : {};

export function traduzir(manipulador: (requisicao: Requisicao) => Promise<Resposta>) {
  return async (requisicao: Requisicao): Promise<Resposta> => {
    try {
      return await manipulador(requisicao);
    } catch (erro) {
      if (erro instanceof ErroConta) throw new ErroHttp(STATUS[erro.codigo], erro.codigo, erro.message);
      throw erro;
    }
  };
}
