/**
 * CLI: enche um banco de TESTE com eventos fictícios de 2025 a 2027. Nunca roda em produção.
 * Uso: AMBIENTE=teste DATABASE_URL_MIGRACAO=... CHAVES_CIFRA=... CHAVE_INDICE=... node src/main/demonstracao.ts
 */
import pg from 'pg';
import { CifradorAesGcm, lerChaves } from '../shared/cripto/aes-gcm.ts';
import { encherComExemplos } from '../shared/db/demonstracao.ts';

const falhar = (mensagem: string): never => {
  process.stderr.write(`✖ ${mensagem}\n`);
  process.exit(1);
};
const { AMBIENTE, DATABASE_URL_MIGRACAO } = process.env;
if (AMBIENTE !== 'teste') falhar('Só roda com AMBIENTE=teste, num banco de teste.');
if (!DATABASE_URL_MIGRACAO) falhar('Defina DATABASE_URL_MIGRACAO, CHAVES_CIFRA e CHAVE_INDICE do banco de teste.');
const cliente = new pg.Client({ connectionString: DATABASE_URL_MIGRACAO });
try {
  await cliente.connect();
  await encherComExemplos(cliente, new CifradorAesGcm(lerChaves(process.env)));
  process.stdout.write('✔ Banco de teste cheio de exemplos.\n');
} catch (falha) {
  falhar((falha as Error).message);
} finally {
  await cliente.end();
}
