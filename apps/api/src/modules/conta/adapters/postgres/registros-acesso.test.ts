/** Registro de uso uma vez por pessoa, IP e dia; entrada sempre (ADR 0040). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Banco } from '../../../../shared/db/banco.ts';
import { registrosAcessoPostgres } from './repositorios.ts';

function bancoFalso() {
  const gravados: unknown[][] = [];
  let falhar = false;
  const banco = {
    transacao: async (_ctx: unknown, fn: (executor: { consultar: (sql: string, p: unknown[]) => Promise<unknown[]> }) => Promise<unknown>) =>
      fn({ consultar: async (_sql, p) => { if (falhar) throw new Error('banco fora'); gravados.push(p); return []; } }),
  } as unknown as Banco;
  return { banco, gravados, falhar: (v: boolean) => { falhar = v; } };
}

test('uso grava uma vez por pessoa, IP e dia; entrada grava sempre', async () => {
  let agora = new Date('2026-12-20T10:00:00Z');
  const f = bancoFalso();
  const r = registrosAcessoPostgres(f.banco, () => agora);
  await r.registrar({ pessoaId: 'p1', ip: '203.0.113.7', evento: 'uso' });
  await r.registrar({ pessoaId: 'p1', ip: '203.0.113.7', evento: 'uso' });
  await r.registrar({ pessoaId: 'p1', ip: '198.51.100.2', evento: 'uso' });
  await r.registrar({ pessoaId: 'p1', ip: '203.0.113.7', evento: 'entrada' });
  agora = new Date('2026-12-21T00:01:00Z');
  await r.registrar({ pessoaId: 'p1', ip: '203.0.113.7', evento: 'uso' });
  assert.deepEqual(f.gravados.map((p) => `${p[1]} ${p[2]}`), [
    '203.0.113.7 uso', '198.51.100.2 uso', '203.0.113.7 entrada', '203.0.113.7 uso',
  ]);
});

test('se o banco falhar, a próxima requisição tenta gravar de novo', async () => {
  const f = bancoFalso();
  const r = registrosAcessoPostgres(f.banco, () => new Date('2026-12-20T10:00:00Z'));
  f.falhar(true);
  await assert.rejects(r.registrar({ pessoaId: 'p1', ip: '203.0.113.7', evento: 'uso' }));
  f.falhar(false);
  await r.registrar({ pessoaId: 'p1', ip: '203.0.113.7', evento: 'uso' });
  assert.equal(f.gravados.length, 1);
});
