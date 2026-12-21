/** O contexto de acesso das políticas de RLS (ADR 0002) e a porta mínima que os repositórios recebem. */
import type { PoolClient, QueryResultRow } from 'pg';

export interface ContextoAcesso {
  readonly pessoaId?: string;
  readonly eventoId?: string;
}

/** Porta mínima que os repositórios recebem: só consulta parametrizada. */
export interface Executor {
  consultar<L extends QueryResultRow>(sql: string, parametros?: readonly unknown[]): Promise<L[]>;
}

export function executor(cliente: PoolClient): Executor {
  return {
    async consultar<L extends QueryResultRow>(sql: string, parametros: readonly unknown[] = []): Promise<L[]> {
      const resultado = await cliente.query<L>(sql, [...parametros]);
      return resultado.rows;
    },
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Só ids no formato UUID chegam ao set_config: nada de texto livre no contexto das políticas. */
export function conferirContexto(contexto: ContextoAcesso): void {
  for (const id of [contexto.pessoaId, contexto.eventoId]) {
    if (id !== undefined && !UUID.test(id)) throw new Error('Contexto de acesso com id inválido.');
  }
}
