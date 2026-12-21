/** Trilha de auditoria: quem fez o quê, sem o conteúdo. */
import type { Banco } from '../../../../shared/db/banco.ts';
import type { Auditoria } from '../../application/portas.ts';

export function auditoriaPostgres(banco: Banco): Auditoria {
  return {
    async registrar(evento) {
      await banco.transacao(evento.atorId ? { pessoaId: evento.atorId } : {}, (executor) =>
        executor.consultar('insert into auditoria (ator_id, acao, dados) values ($1, $2, $3)', [evento.atorId, evento.acao, evento.dados ?? {}]));
    },
  };
}
