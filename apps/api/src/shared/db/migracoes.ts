/** Lê os arquivos .sql numerados (0001_descricao.sql) com a versão e o SHA-256 de cada um (ADR 0013). */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Migracao {
  readonly versao: string;
  readonly nome: string;
  readonly sql: string;
  readonly checksum: string;
}

const PADRAO_ARQUIVO = /^(\d{4})_([a-z0-9_]+)\.sql$/;

export function lerMigracoes(pasta: string): Migracao[] {
  const arquivos = readdirSync(pasta).filter((arquivo) => arquivo.endsWith('.sql')).sort();
  const vistas = new Set<string>();
  return arquivos.map((arquivo) => {
    const [, versao, nome] = PADRAO_ARQUIVO.exec(arquivo) ?? [];
    if (!versao || !nome) throw new Error(`Nome de migração inválido: ${arquivo} (use 0001_descricao.sql)`);
    if (vistas.has(versao)) throw new Error(`Versão de migração repetida: ${versao}`);
    vistas.add(versao);
    const sql = readFileSync(join(pasta, arquivo), 'utf8');
    return { versao, nome, sql, checksum: createHash('sha256').update(sql).digest('hex') };
  });
}

/** Migração aplicada não se edita nem some dos arquivos. */
export function conferirAplicadas(aplicadas: ReadonlyMap<string, string>, migracoes: readonly Migracao[]): void {
  for (const [versao, checksum] of aplicadas) {
    const atual = migracoes.find((migracao) => migracao.versao === versao);
    if (!atual) throw new Error(`A migração ${versao} está no banco mas não existe mais nos arquivos.`);
    if (atual.checksum !== checksum) {
      throw new Error(`A migração ${versao}_${atual.nome} mudou depois de aplicada. Crie uma nova migração em vez de editar.`);
    }
  }
}
