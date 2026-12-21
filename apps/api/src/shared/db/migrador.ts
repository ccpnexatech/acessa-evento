/**
 * Migrador próprio (ADR 0013): aplica arquivos .sql numerados em ordem,
 * cada um numa transação, e guarda versão + SHA-256 numa tabela de controle.
 * Um arquivo já aplicado que mudou depois é erro: migração aplicada não se edita.
 */
import type { ClientBase } from 'pg';
import { conferirAplicadas } from './migracoes.ts';
import type { Migracao } from './migracoes.ts';

export { lerMigracoes } from './migracoes.ts';
export type { Migracao } from './migracoes.ts';

const TRAVA = 7_341_022; // pg_advisory_lock: impede duas migrações simultâneas

export interface ResultadoMigracao {
  readonly aplicadas: readonly string[];
  readonly jaAplicadas: number;
}

export async function migrar(cliente: ClientBase, migracoes: readonly Migracao[]): Promise<ResultadoMigracao> {
  await cliente.query('select pg_advisory_lock($1)', [TRAVA]);
  try {
    await cliente.query(`create table if not exists esquema_migracoes (
      versao text primary key,
      nome text not null,
      checksum text not null,
      aplicada_em timestamptz not null default now()
    )`);
    const { rows } = await cliente.query<{ versao: string; checksum: string }>('select versao, checksum from esquema_migracoes');
    const aplicadas = new Map(rows.map((linha) => [linha.versao, linha.checksum]));

    conferirAplicadas(aplicadas, migracoes);
    const novas: string[] = [];
    for (const migracao of migracoes) {
      if (aplicadas.has(migracao.versao)) continue;
      await aplicar(cliente, migracao);
      novas.push(`${migracao.versao}_${migracao.nome}`);
    }
    return { aplicadas: novas, jaAplicadas: aplicadas.size };
  } finally {
    await cliente.query('select pg_advisory_unlock($1)', [TRAVA]);
  }
}

async function aplicar(cliente: ClientBase, migracao: Migracao): Promise<void> {
  await cliente.query('begin');
  try {
    await cliente.query(migracao.sql);
    await cliente.query('insert into esquema_migracoes (versao, nome, checksum) values ($1, $2, $3)', [migracao.versao, migracao.nome, migracao.checksum]);
    await cliente.query('commit');
  } catch (erro) {
    await cliente.query('rollback');
    throw new Error(`Falha na migração ${migracao.versao}_${migracao.nome}: ${(erro as Error).message}`, { cause: erro });
  }
}
