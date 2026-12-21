/**
 * Adaptador Postgres dos cadastros simples. Um único conjunto de instruções,
 * montado a partir do catálogo: nomes de tabela e coluna vêm só de constantes
 * deste adaptador e do catálogo, nunca da requisição. Quem pode o quê é
 * decidido pela RLS; aqui o erro do banco vira ErroDominio.
 */
import type { Banco } from '../../../../shared/db/banco.ts';
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { Registro, RepositorioCadastros } from '../../application/cadastros.ts';
import { alteracao, insercao, listagem, remocao } from './instrucoes.ts';
import type { Instrucao } from './instrucoes.ts';
import { MENSAGENS } from './mensagens.ts';

export function repositorioCadastros(banco: Banco): RepositorioCadastros {
  const consultar = (pessoaId: string, { sql, parametros }: Instrucao) =>
    banco.transacao({ pessoaId }, (executor) => executor.consultar<Registro>(sql, parametros));
  const escrever = (pessoaId: string, instrucao: Instrucao) => comErroDeBanco(() => consultar(pessoaId, instrucao), MENSAGENS);

  return {
    async escopo(pessoaId, tipo, referencia) {
      const sql = tipo === 'evento' ? 'select id from evento where slug = $1' : 'select id from organizacao where id = $1';
      const [linha] = await consultar(pessoaId, { sql, parametros: [referencia] });
      return linha?.id ?? null;
    },
    listar(pessoaId, nome, escopoId) {
      return consultar(pessoaId, listagem(nome, escopoId));
    },
    async criar(pessoaId, nome, escopoId, valores) {
      const [linha] = await escrever(pessoaId, insercao(nome, escopoId, pessoaId, valores));
      if (!linha) throw new Error('insert sem linha devolvida');
      return linha;
    },
    async alterar(pessoaId, nome, escopoId, id, valores) {
      const [linha] = await escrever(pessoaId, alteracao(nome, escopoId, id, valores));
      return linha ?? null;
    },
    async apagar(pessoaId, nome, escopoId, id) {
      return (await escrever(pessoaId, remocao(nome, escopoId, id))).length > 0;
    },
  };
}
