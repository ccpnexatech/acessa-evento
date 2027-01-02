/**
 * Tarefas de manutenção do banco, chamadas de hora em hora pelo servidor:
 * expurgo de dados com prazo (ADR 0012 e 0027), registros de acesso com mais de 6 meses
 * (ADR 0040), conversas com a equipe 30 dias depois do evento (ADR 0061) e reservas de estande vencidas (ADR 0028).
 * Cada função do banco é idempotente; rodar duas vezes não faz mal.
 */
import type { Banco } from './banco.ts';

export interface ResultadoManutencao {
  readonly acessibilidade: number;
  readonly meia: number;
  readonly reservas: number;
  readonly registrosAcesso: number;
  readonly esperas: number;
  readonly chamados: number;
}

export async function rodarManutencao(banco: Banco): Promise<ResultadoManutencao> {
  const [linha] = await banco.transacao({}, (executor) => executor.consultar<ResultadoManutencao>(
    'select expurgar_acessibilidade() as acessibilidade, expurgar_meia() as meia, liberar_reservas_vencidas() as reservas, expurgar_registros_acesso() as "registrosAcesso", vencer_esperas() as esperas, expurgar_chamados() as chamados'));
  return linha ?? { acessibilidade: 0, meia: 0, reservas: 0, registrosAcesso: 0, esperas: 0, chamados: 0 };
}
