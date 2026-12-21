/** Consulta de leitura com o contexto da pessoa, que a RLS usa para decidir. Sem pessoa, vale o que é público. */
import type { Banco } from './banco.ts';

export type Ler = <Linha extends Record<string, unknown>>(pessoaId: string | null, sql: string, valores?: unknown[]) => Promise<Linha[]>;

export const lerCom = (banco: Banco): Ler => (pessoaId, sql, valores = []) =>
  banco.transacao(pessoaId ? { pessoaId } : {}, (executor) => executor.consultar(sql, valores));
