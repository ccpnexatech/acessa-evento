/** Grava a fila de check-ins de uma vez: só ingressos do evento entram, e a situação vem da view do banco. */
import type { Executor } from '../../../../shared/db/banco.ts';
import type { CheckinEnviado, Situacao } from '../../domain/credenciamento.ts';

const INSERIR = `insert into checkin (id, ingresso_id, evento_id, equipe_id, portao, metodo, feito_em)
             values ($1, $2, $3, $4, $5, $6, $7) on conflict (id) do nothing returning id`;

export async function gravarCheckins(executor: Executor, pessoaId: string, eventoId: string, checkins: readonly CheckinEnviado[]) {
  // Só ingressos deste evento entram; os outros voltam como "ignorado".
  const doEvento = await executor.consultar<{ id: string }>(
    'select id from ingresso where evento_id = $1 and id = any ($2::uuid[])', [eventoId, checkins.map((checkin) => checkin.ingressoId)]);
  const validos = new Set(doEvento.map((ingresso) => ingresso.id));
  const novos: string[] = [];
  for (const checkin of checkins.filter((candidato) => validos.has(candidato.ingressoId))) {
    const [gravado] = await executor.consultar<{ id: string }>(INSERIR,
      [checkin.id, checkin.ingressoId, eventoId, pessoaId, checkin.portao, checkin.metodo, checkin.feitoEm]);
    if (gravado) novos.push(gravado.id);
  }
  const relatorio = await executor.consultar<{ id: string; situacao: Situacao }>(
    'select id, situacao from checkin_relatorio where evento_id = $1 and id = any ($2::uuid[])', [eventoId, checkins.map((checkin) => checkin.id)]);
  return { novos, situacao: new Map(relatorio.map((linha) => [linha.id, linha.situacao] as const)) };
}
