/** Regras puras do credenciamento (feature 04). */
import type { CheckinEnviado, Situacao } from './tipos.ts';

export { MAXIMO_POR_LOTE, validarLote } from './lote.ts';
export { ErroCredenciamento } from './tipos.ts';
export type { CheckinEnviado, CodigoErroCredenciamento, EventoEquipe, MetodoCheckin, Participante, Situacao } from './tipos.ts';

/** Mesma regra do banco: por ingresso, o primeiro pelo horário (desempate pelo id) vale. */
export function situacoes(checkins: readonly Pick<CheckinEnviado, 'id' | 'ingressoId' | 'feitoEm'>[]): Map<string, Situacao> {
  const ordenados = [...checkins].sort((primeiro, segundo) => primeiro.feitoEm.localeCompare(segundo.feitoEm) || primeiro.id.localeCompare(segundo.id));
  const vistos = new Set<string>();
  const resultado = new Map<string, Situacao>();
  for (const checkin of ordenados) {
    resultado.set(checkin.id, vistos.has(checkin.ingressoId) ? 'repetido' : 'valido');
    vistos.add(checkin.ingressoId);
  }
  return resultado;
}
