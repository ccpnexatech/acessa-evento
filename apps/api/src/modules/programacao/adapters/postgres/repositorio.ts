/** Adaptador Postgres da programação; a RLS decide o que é visível. */
import type { Banco, ContextoAcesso } from '../../../../shared/db/banco.ts';
import type { RepositorioProgramacao } from '../../application/casos-de-uso.ts';
import type { Atividade, Evento } from '../../domain/programacao.ts';
import { SQL_AGENDA, SQL_EVENTO, SQL_VERSAO } from './consultas.ts';

const contextoDe = (pessoaId: string | null, eventoId?: string): ContextoAcesso => ({
  ...(pessoaId ? { pessoaId } : {}),
  ...(eventoId ? { eventoId } : {}),
});

export function repositorioProgramacao(banco: Banco): RepositorioProgramacao {
  return {
    async eventoPorSlug(slug, pessoaId) {
      const [evento] = await banco.transacao(contextoDe(pessoaId), (executor) =>
        executor.consultar<Evento>(
          SQL_EVENTO, [slug]));
      return evento ?? null;
    },
    async versaoAgenda(eventoId, pessoaId) {
      const [agenda] = await banco.transacao(contextoDe(pessoaId, eventoId), (executor) =>
        executor.consultar<{ versao: string }>(
          SQL_VERSAO, [eventoId]));
      return agenda?.versao ?? '';
    },
    async agenda(eventoId, pessoaId) {
      return banco.transacao(contextoDe(pessoaId, eventoId), (executor) =>
        executor.consultar<Atividade>(
          SQL_AGENDA, [eventoId]));
    },
    async favoritos(pessoaId, eventoId) {
      const linhas = await banco.transacao(contextoDe(pessoaId, eventoId), (executor) =>
        executor.consultar<{ id: string }>(
          'select f.atividade_id as id from favorito f join atividade a on a.id = f.atividade_id where a.evento_id = $1 order by a.inicio', [eventoId]));
      return linhas.map((linha) => linha.id);
    },
    async favoritar(pessoaId, atividadeId) {
      return banco.transacao(contextoDe(pessoaId), async (executor) => {
        const [visivel] = await executor.consultar('select 1 from atividade where id = $1', [atividadeId]);
        if (!visivel) return false;
        await executor.consultar('insert into favorito (pessoa_id, atividade_id) values ($1, $2) on conflict do nothing', [pessoaId, atividadeId]);
        return true;
      });
    },
    async desfavoritar(pessoaId, atividadeId) {
      await banco.transacao(contextoDe(pessoaId), (executor) => executor.consultar('delete from favorito where atividade_id = $1', [atividadeId]));
    },
  };
}
