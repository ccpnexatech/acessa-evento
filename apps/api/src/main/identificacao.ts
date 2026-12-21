/** Quem está chamando: a pessoa do token Bearer, pelo caso de uso do módulo conta. Token inválido vira 401. */
import type { DependenciasConta } from '../modules/conta/application/portas.ts';
import { Autenticar } from '../modules/conta/application/acesso.ts';
import type { Identificacao } from '../modules/programacao/adapters/http/rotas-programacao.ts';
import { ErroHttp } from '../shared/http/tipos.ts';
import type { Requisicao } from '../shared/http/tipos.ts';
import { ErroConta } from '../modules/conta/domain/regras.ts';

/** Identifica a pessoa pelo token Bearer, usando o caso de uso do módulo conta. */
export function identificacao(conta: DependenciasConta): Identificacao {
  const autenticar = new Autenticar(conta);
  const token = (requisicao: Requisicao): string | undefined => {
    const [tipo, valor] = (requisicao.cabecalhos['authorization'] ?? '').split(' ');
    return tipo?.toLowerCase() === 'bearer' ? valor : undefined;
  };
  const exigir = async (requisicao: Requisicao) => {
    try {
      return { pessoaId: (await autenticar.executar(token(requisicao), requisicao.ip)).pessoaId };
    } catch (erro) {
      if (erro instanceof ErroConta) throw new ErroHttp(401, erro.codigo, erro.message);
      throw erro;
    }
  };
  return {
    exigir,
    opcional: async (requisicao) => (requisicao.cabecalhos['authorization'] ? exigir(requisicao) : null),
  };
}
