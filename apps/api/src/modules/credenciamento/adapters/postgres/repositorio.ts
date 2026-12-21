/** Adaptador Postgres do credenciamento; a RLS confere o papel da equipe a cada escrita. */
import type { Banco } from '../../../../shared/db/banco.ts';
import type { RepositorioCredenciamento } from '../../application/casos-de-uso.ts';
import type { EventoEquipe, Participante } from '../../domain/credenciamento.ts';
import { gravarCheckins } from './checkins.ts';

const CAMPOS_EVENTO = `e.id, e.slug, e.nome, to_char(e.inicio, 'YYYY-MM-DD') as inicio, to_char(e.fim, 'YYYY-MM-DD') as fim`;

export function repositorioCredenciamento(banco: Banco): RepositorioCredenciamento {
  return {
    async evento(pessoaId, slug) {
      const [evento] = await banco.transacao({ pessoaId }, (executor) => executor.consultar<EventoEquipe>(`select ${CAMPOS_EVENTO} from evento e where e.slug = $1`, [slug]));
      return evento ?? null;
    },
    async eDaEquipe(pessoaId, eventoId) {
      const [papel] = await banco.transacao({ pessoaId }, (executor) =>
        executor.consultar<{ ok: boolean }>("select tem_papel($1, array['admin', 'credenciamento']) as ok", [eventoId]));
      return Boolean(papel?.ok);
    },
    eventosDaEquipe(pessoaId) {
      return banco.transacao({ pessoaId }, (executor) =>
        executor.consultar<EventoEquipe>(
          // tem_papel cobre vários papéis da mesma pessoa e o dono ou admin da organização (ADR 0025).
          `select ${CAMPOS_EVENTO} from evento e
           where tem_papel(e.id, array['admin', 'credenciamento']) order by e.inicio`));
    },
    participantes(pessoaId, eventoId) {
      return banco.transacao({ pessoaId }, async (executor) => {
        const linhas = await executor.consultar<{ ingresso_id: string; nome: string; tipo: string; recursos: string[]; checkin_em: Date | null; checkin_portao: string | null }>(
          'select * from lista_credenciamento($1)', [eventoId]);
        return linhas.map((linha): Participante => ({
          ingressoId: linha.ingresso_id,
          nome: linha.nome,
          tipo: linha.tipo,
          recursos: linha.recursos,
          checkin: linha.checkin_em ? { em: linha.checkin_em.toISOString(), portao: linha.checkin_portao ?? '' } : null,
        }));
      });
    },
    registrar(pessoaId, eventoId, checkins) {
      return banco.transacao({ pessoaId, eventoId }, (executor) => gravarCheckins(executor, pessoaId, eventoId, checkins));
    },
  };
}
