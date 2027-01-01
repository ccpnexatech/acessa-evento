import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { criarServidor } from './servidor.ts';
import { Roteador } from './roteador.ts';
import { ErroHttp } from './tipos.ts';
import { loggerSilencioso } from '../logger.ts';
import { criarLimitador } from './limitador.ts';

let servidor: Server;
let base: string;
const capturados: { erro: unknown; etiquetas: Readonly<Record<string, string>> | undefined }[] = [];

before(async () => {
  const r = new Roteador()
    .registrar('GET', '/ola', async () => ({ status: 200, corpo: { ola: 'mundo' } }))
    .registrar('POST', '/eco', async (requisicao) => ({ status: 201, corpo: { recebido: requisicao.corpo } }))
    .registrar('GET', '/proibido', async () => { throw new ErroHttp(403, 'sem_permissao', 'Sem permissão.'); })
    .registrar('GET', '/quebra', async () => { throw new Error('boom'); })
    .registrar('DELETE', '/vazio', async () => ({ status: 204 }))
    .registrar('GET', '/pagina', async () => ({ status: 200, html: '<!doctype html><p>oi</p>' }));
  servidor = criarServidor({ roteador: r, logger: loggerSilencioso, corsOrigens: ['https://app.exemplo'], producao: true, limiteCorpoBytes: 32,
    relator: { capturar: (erro, c) => void capturados.push({ erro, etiquetas: c?.etiquetas }) } });
  await new Promise<void>((ok) => servidor.listen(0, ok));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => new Promise<void>((ok) => servidor.close(() => ok())));

test('responde JSON com cabeçalhos de segurança e id da requisição', async () => {
  const r = await fetch(`${base}/ola/`);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ola: 'mundo' });
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(r.headers.get('x-frame-options'), 'DENY');
  assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.match(r.headers.get('strict-transport-security') ?? '', /max-age=/);
  assert.match(r.headers.get('x-request-id') ?? '', /^[0-9a-f-]{36}$/);
});

test('página HTML sai como text/html, sem script na CSP', async () => {
  const r = await fetch(`${base}/pagina`);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('content-type'), 'text/html; charset=utf-8');
  assert.equal(await r.text(), '<!doctype html><p>oi</p>');
  const csp = r.headers.get('content-security-policy') ?? '';
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /img-src https:/);
  assert.doesNotMatch(csp, /script-src/);
  assert.equal(r.headers.get('x-frame-options'), 'DENY');
});

test('lê corpo JSON', async () => {
  const r = await fetch(`${base}/eco`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"a":1}' });
  assert.equal(r.status, 201);
  assert.deepEqual(await r.json(), { recebido: { a: 1 } });
});

test('aceita POST sem corpo', async () => {
  const r = await fetch(`${base}/eco`, { method: 'POST' });
  assert.deepEqual(await r.json(), {});
});

test('responde 204 sem corpo', async () => {
  const r = await fetch(`${base}/vazio`, { method: 'DELETE' });
  assert.equal(r.status, 204);
  assert.equal(r.headers.get('content-type'), null);
});

for (const [nome, init, status, codigo] of [
  ['JSON inválido', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' }, 400, 'json_invalido'],
  ['tipo não suportado', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: 'oi' }, 415, 'tipo_nao_suportado'],
  ['corpo grande demais', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ x: 'y'.repeat(64) }) }, 413, 'corpo_grande_demais'],
] as const) {
  test(`recusa ${nome} com Problem Details`, async () => {
    const r = await fetch(`${base}/eco`, init);
    assert.equal(r.status, status);
    assert.match(r.headers.get('content-type') ?? '', /application\/problem\+json/);
    const corpo = (await r.json()) as Record<string, unknown>;
    assert.equal(corpo['codigo'], codigo);
    assert.equal(corpo['idRequisicao'], r.headers.get('x-request-id'));
  });
}

test('erro conhecido mantém status e código', async () => {
  const r = await fetch(`${base}/proibido`);
  assert.equal(r.status, 403);
  assert.equal(((await r.json()) as { codigo: string }).codigo, 'sem_permissao');
});

test('erro inesperado vira 500 sem vazar detalhes', async () => {
  const r = await fetch(`${base}/quebra`);
  assert.equal(r.status, 500);
  const texto = await r.text();
  assert.doesNotMatch(texto, /boom/);
  assert.match(texto, /erro_interno/);
  // Só o 500 vai para o relator, com rota e id da requisição.
  assert.equal(capturados.length, 1);
  assert.equal((capturados[0]?.erro as Error).message, 'boom');
  assert.deepEqual(capturados[0]?.etiquetas, { rota: 'GET /quebra', requisicao: r.headers.get('x-request-id') });
  await fetch(`${base}/proibido`);
  assert.equal(capturados.length, 1);
});

test('método fora da lista é 405', async () => {
  const r = await fetch(`${base}/ola`, { method: 'PROPFIND' });
  assert.equal(r.status, 405);
});

test('CORS só para origens permitidas', async () => {
  const ok = await fetch(`${base}/ola`, { headers: { origin: 'https://app.exemplo' } });
  assert.equal(ok.headers.get('access-control-allow-origin'), 'https://app.exemplo');
  const fora = await fetch(`${base}/ola`, { headers: { origin: 'https://mal.exemplo' } });
  assert.equal(fora.headers.get('access-control-allow-origin'), null);
});

test('preflight: 204 para origem permitida, 403 para as outras', async () => {
  const ok = await fetch(`${base}/eco`, { method: 'OPTIONS', headers: { origin: 'https://app.exemplo' } });
  assert.equal(ok.status, 204);
  assert.match(ok.headers.get('access-control-allow-headers') ?? '', /idempotency-key/);
  const fora = await fetch(`${base}/eco`, { method: 'OPTIONS', headers: { origin: 'https://mal.exemplo' } });
  assert.equal(fora.status, 403);
});

test('passa do limite por IP: 429 com Retry-After, em Problem Details', async () => {
  const r = new Roteador().registrar('GET', '/ola', async () => ({ status: 200, corpo: {} }));
  const s = criarServidor({ roteador: r, logger: loggerSilencioso, corsOrigens: [], producao: false, confiarProxy: true,
    limitador: criarLimitador({ porMinuto: 2, porRedePorMinuto: 100, sensiveisPorMinuto: 1 }) });
  await new Promise<void>((ok) => s.listen(0, ok));
  const url = `http://127.0.0.1:${(s.address() as AddressInfo).port}/ola`;
  try {
    const de = (ip: string) => fetch(url, { headers: { 'x-forwarded-for': `9.9.9.9, ${ip}` } });
    assert.equal((await de('1.1.1.1')).status, 200);
    assert.equal((await de('1.1.1.1')).status, 200);
    const bloqueada = await de('1.1.1.1');
    assert.equal(bloqueada.status, 429);
    assert.match(bloqueada.headers.get('retry-after') ?? '', /^\d+$/);
    assert.equal(((await bloqueada.json()) as { codigo: string }).codigo, 'muitas_requisicoes');
    // O IP real é o último salto: outro cliente atrás do mesmo proxy não é afetado.
    assert.equal((await de('2.2.2.2')).status, 200);
  } finally {
    await new Promise<void>((ok) => s.close(() => ok()));
  }
});

test('IPv4 dentro de IPv6 vira IPv4 puro; IPv6 e IPv4 ficam como estão', async () => {
  const { semPrefixoV4 } = await import('./servidor.ts');
  assert.equal(semPrefixoV4('::ffff:127.0.0.1'), '127.0.0.1');
  assert.equal(semPrefixoV4('203.0.113.7'), '203.0.113.7');
  assert.equal(semPrefixoV4('2001:db8::1'), '2001:db8::1');
});
