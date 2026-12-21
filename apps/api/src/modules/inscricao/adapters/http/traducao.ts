/** ErroInscricao para status HTTP estáveis. */
import { ErroHttp } from '../../../../shared/http/tipos.ts';
import type { Requisicao, Resposta } from '../../../../shared/http/tipos.ts';
import { ErroInscricao } from '../../domain/inscricao.ts';
import type { CodigoErroInscricao } from '../../domain/inscricao.ts';

const STATUS: Readonly<Record<CodigoErroInscricao, number>> = {
  evento_inexistente: 404,
  tipo_inexistente: 422,
  dados_invalidos: 422,
  chave_invalida: 400,
  inscricoes_fechadas: 409,
  esgotado: 409,
  ja_inscrito: 409,
  pagamento_recusado: 402,
};

export function traduzir(manipular: (requisicao: Requisicao) => Promise<Resposta>) {
  return async (requisicao: Requisicao): Promise<Resposta> => {
    try {
      return await manipular(requisicao);
    } catch (erro) {
      if (erro instanceof ErroInscricao) throw new ErroHttp(STATUS[erro.codigo], erro.codigo, erro.message);
      throw erro;
    }
  };
}
