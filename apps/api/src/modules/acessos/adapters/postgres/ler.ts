/** Consulta de leitura com o contexto da pessoa, que a RLS usa para decidir. */
import type { Banco } from '../../../../shared/db/banco.ts';

export type Ler = <Linha extends Record<string, unknown>>(pessoaId: string, sql: string, valores?: unknown[]) => Promise<Linha[]>;

export const lerCom = (banco: Banco): Ler => (pessoaId, sql, valores = []) =>
  banco.transacao({ pessoaId }, (executor) => executor.consultar(sql, valores));
