/** Enche um banco de TESTE com 30 eventos fictícios e dá e-mail às contas de exemplo. Recusa banco com gente de verdade. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { ClientBase } from 'pg';
import type { CifradorAesGcm } from '../cripto/aes-gcm.ts';

const CONTEXTO_EMAIL = 'pessoa.email';
const ARQUIVO = fileURLToPath(new URL('../../../db/demonstracao/picote.sql', import.meta.url));
/** A posição na lista é o número da pessoa no arquivo .sql. */
export const CONTAS_DE_EXEMPLO = ['organiza@exemplo.invalid', 'participa@exemplo.invalid', 'portaria@exemplo.invalid', 'equipe@exemplo.invalid'] as const;

async function recusarGenteDeVerdade(cliente: ClientBase): Promise<void> {
  const { rows: [conta] } = await cliente.query<{ total: number }>(
    `select count(*)::int as total from pessoa
     where id not in (select md5('demo-pessoa-' || numero)::uuid from generate_series(1, 2400) numero)`);
  if (conta && conta.total > 0) throw new Error('Este banco tem contas que não são de exemplo. Use um banco de teste.');
}

async function darEmails(cliente: ClientBase, cifrador: CifradorAesGcm): Promise<void> {
  await cliente.query(
    `update pessoa set email_cifrado = $1 where id in (select md5('demo-pessoa-' || numero)::uuid from generate_series(1, 2400) numero)`,
    [cifrador.cifrar('ninguem@exemplo.invalid', CONTEXTO_EMAIL)]);
  for (const [indice, email] of CONTAS_DE_EXEMPLO.entries()) {
    await cliente.query(`update pessoa set email_cifrado = $1, email_hash = $2 where id = md5('demo-pessoa-' || $3::int)::uuid`,
      [cifrador.cifrar(email, CONTEXTO_EMAIL), cifrador.indice(email, CONTEXTO_EMAIL), indice + 1]);
  }
}

export async function encherComExemplos(cliente: ClientBase, cifrador: CifradorAesGcm): Promise<void> {
  await cliente.query('begin');
  try {
    await recusarGenteDeVerdade(cliente);
    await cliente.query(readFileSync(ARQUIVO, 'utf8'));
    await darEmails(cliente, cifrador);
    await cliente.query('commit');
  } catch (falha) {
    await cliente.query('rollback');
    throw falha;
  }
}
