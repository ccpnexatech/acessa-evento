/** Sessões: criar, validar pelo hash do token e revogar. */
import type { Banco } from '../../../../shared/db/banco.ts';
import type { RepositorioSessoes } from '../../application/portas.ts';
import { bytes } from './bytes.ts';

export function repositorioSessoes(banco: Banco): RepositorioSessoes {
  return {
    async criar(dados) {
      await banco.transacao({ pessoaId: dados.pessoaId }, (executor) =>
        executor.consultar('insert into sessao (pessoa_id, token_hash, expira_em) values ($1, $2, $3)', [dados.pessoaId, bytes(dados.tokenHash), dados.expiraEm]));
    },
    async validar(tokenHash) {
      const [linha] = await banco.transacao({}, (executor) =>
        executor.consultar<{ sessao_id: string; pessoa_id: string }>('select sessao_id, pessoa_id from sessao_validar($1)', [bytes(tokenHash)]));
      return linha ? { sessaoId: linha.sessao_id, pessoaId: linha.pessoa_id } : null;
    },
    async revogar(pessoaId, sessaoId) {
      await banco.transacao({ pessoaId }, (executor) =>
        executor.consultar('update sessao set revogada_em = now() where id = $1 and revogada_em is null', [sessaoId]));
    },
  };
}
