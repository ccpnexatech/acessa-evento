/**
 * Roda o compilador do TypeScript 7 (nativo, em Go) instalado como `typescript-7`.
 *
 * O pacote `typescript` continua na 6.x porque o typescript-eslint e o Expo
 * importam a API em JavaScript dele, que o TypeScript 7 não tem no mesmo
 * formato (ADR 0038). Os dois pacotes publicam um binário chamado `tsc`, e o
 * npm escolhe um deles para `node_modules/.bin`; este script tira a dúvida e
 * sempre chama o 7.
 *
 * Uso: node scripts/tsc.ts [argumentos do tsc...]
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const pacote = require.resolve('typescript-7/package.json');
const tsc = join(dirname(pacote), 'bin', 'tsc');

const { status, signal } = spawnSync(process.execPath, [tsc, ...process.argv.slice(2)], { stdio: 'inherit' });
process.exit(status ?? (signal ? 1 : 0));
