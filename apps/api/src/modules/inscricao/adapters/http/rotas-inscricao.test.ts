import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Roteador } from '../../../../shared/http/roteador.ts';
import { criarServidor } from '../../../../shared/http/servidor.ts';
import { ErroHttp } from '../../../../shared/http/tipos.ts';
import { loggerSilencioso } from '../../../../shared/logger.ts';
import { InscricaoServico } from '../../application/casos-de-uso.ts';
import type { FiltrosEventos } from '../../domain/inscricao.ts';
import { pagamentoSimulado } from '../pagamento-simulado.ts';
import { registrarRotasInscricao } from './rotas-inscricao.ts';
import type { Ingresso, IngressoSalvo } from '../../domain/inscricao.ts';
import { assinadorEd25519, novaChavePrivada } from '../../../../shared/qr/ed25519.ts';

const TIPO = '01900000-0000-7000-8000-000000000001';
const ING: IngressoSalvo = { id: 'i1', eventoId: 'e1', tipo: 'Congressista', nome: 'Ana', checkin: null, emitidoEm: 'x', evento: { slug: 'cocal-2026', nome: 'COCAL 2026', inicio: '2026-07-01', fim: '2026-07-03', local: 'F' } };
let servidor: Server;
let base: string;
let recebido: FiltrosEventos | null = null;

before(async () => {
  const evento = {
    id: 'e1', slug: 'cocal-2026', nome: 'COCAL 2026', inicio: '2026-07-01', fim: '2026-07-03', local: 'F', fuso: 'America/Fortaleza',
    descricao: null, recursosOferecidos: ['libras' as const], inscricoesAbertas: true, destaques: [],
    tipo: 'congresso' as const, termos: ['saúde'], capaUrl: null, capaDescricao: null, organizacao: 'COCAL', mesa: [],
    tipos: [{ id: TIPO, nome: 'Congressista', descricao: null, precoCentavos: 100, esgotado: false }],
  };
  let aprovado = false;
  const servico = new InscricaoServico({
    repositorio: {
      eventos: async (r) => {
        recebido = r;
        return [evento];
      },
      evento: async (slug) => (slug === 'cocal-2026' ? evento : null),
      pedidoPorChave: async (_p, chave) => (aprovado && chave === 'repetida-0000000001' ? { id: 'ped', status: 'aprovado', metodo: 'pix', valorCentavos: 100, tipoIngressoId: TIPO, eventoId: 'e1' } : null),
      temIngresso: async () => false,
      reservar: async (_p, r) => ({ id: 'ped', status: 'pendente', metodo: r.metodo, valorCentavos: 100, tipoIngressoId: TIPO, eventoId: 'e1' }),
      concluir: async (_p, _id, status) => {
        aprovado = status === 'aprovado';
        return aprovado ? ING : null;
      },
      ingressoDoPedido: async () => ING,
      ingressos: async () => [ING],
    },
    pagamento: pagamentoSimulado(),
    auditoria: { registrar: async () => undefined },
    notificador: { recibo: async () => undefined },
    assinador: assinadorEd25519('t', novaChavePrivada()),
  });
  const r = new Roteador();
  registrarRotasInscricao(r, servico, {
    exigir: async (requisicao) => {
      if (requisicao.cabecalhos['authorization'] !== 'Bearer ok') throw new ErroHttp(401, 'sessao_invalida', 'Entre de novo.');
      return { pessoaId: 'p1' };
    },
    opcional: async () => null,
  });
  servidor = criarServidor({ roteador: r, logger: loggerSilencioso, corsOrigens: [], producao: false });
  await new Promise<void>((ok) => servidor.listen(0, ok));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => new Promise<void>((ok) => servidor.close(() => ok())));

const inscrever = (chave: string | null, corpo: unknown, auth = 'Bearer ok') =>
  fetch(`${base}/eventos/cocal-2026/inscricoes`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: auth, ...(chave ? { 'idempotency-key': chave } : {}) },
    body: JSON.stringify(corpo),
  });

test('lista pública com filtro e cache curto; detalhe sem cache; 404 para evento inexistente', async () => {
  const l = await fetch(`${base}/eventos?recurso=libras`);
  assert.equal(l.status, 200);
  assert.equal(l.headers.get('cache-control'), 'public, max-age=60');
  assert.deepEqual(recebido, { recurso: 'libras', tipo: null, busca: null });
  assert.equal((await fetch(`${base}/eventos?recurso=xyz`)).status, 422);
  await fetch(`${base}/eventos?tipo=show&q=${encodeURIComponent('  forró   pé ')}`);
  assert.deepEqual(recebido, { recurso: null, tipo: 'show', busca: 'forró pé' });
  assert.equal((await fetch(`${base}/eventos?tipo=rave`)).status, 422);
  await fetch(`${base}/eventos?q=a`);
  assert.equal((recebido as FiltrosEventos | null)?.busca, null, 'uma letra só não filtra');
  const d = await fetch(`${base}/eventos/cocal-2026`);
  assert.equal(d.headers.get('cache-control'), 'no-store');
  assert.equal(((await d.json()) as { tipos: unknown[] }).tipos.length, 1);
  assert.equal((await fetch(`${base}/eventos/nao-existe`)).status, 404);
});

test('inscrição: 201 na primeira, 200 ao repetir a chave; exige sessão e chave', async () => {
  const corpo = { tipoIngressoId: TIPO, metodo: 'pix' };
  assert.equal((await inscrever('repetida-0000000001', corpo, 'Bearer x')).status, 401);
  assert.equal((await inscrever(null, corpo)).status, 400);
  const a = await inscrever('repetida-0000000001', corpo);
  assert.equal(a.status, 201);
  assert.equal(((await a.json()) as { ingresso: Ingresso }).ingresso.id, 'i1');
  assert.equal((await inscrever('repetida-0000000001', corpo)).status, 200);
});

test('cartão recusado vira 402 com mensagem pronta para a tela', async () => {
  const r = await inscrever('recusada-000000001', { tipoIngressoId: TIPO, metodo: 'cartao', cartao: { numero: '4000000000000002' } });
  assert.equal(r.status, 402);
  const p = (await r.json()) as { codigo: string; detalhe?: string; titulo?: string };
  assert.equal(p.codigo, 'pagamento_recusado');
});

test('ingressos da pessoa, só com sessão', async () => {
  assert.equal((await fetch(`${base}/ingressos`)).status, 401);
  const r = await fetch(`${base}/ingressos`, { headers: { authorization: 'Bearer ok' } });
  assert.equal(r.headers.get('cache-control'), 'private, no-store');
  assert.equal(((await r.json()) as { ingressos: unknown[] }).ingressos.length, 1);
});

test('link de compartilhar: página pública com prévia, botão para o app e 404 em HTML', async () => {
  const r = await fetch(`${base}/e/cocal-2026`);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('content-type'), 'text/html; charset=utf-8');
  assert.equal(r.headers.get('cache-control'), 'public, max-age=300');
  const html = await r.text();
  assert.match(html, /<html lang="pt-BR">/);
  assert.match(html, /<meta property="og:title" content="COCAL 2026">/);
  assert.match(html, /og:description" content="1 a 3 de julho de 2026 · F · Com intérprete de libras"/);
  assert.doesNotMatch(html, /og:image/);
  assert.match(html, /href="acessaevento:\/\/evento\/cocal-2026">Abrir no app Acessa Evento</);
  assert.doesNotMatch(html, /<script/i);
  for (const caminho of ['/e/nao-existe', '/e/SLUG%20RUIM']) {
    const n = await fetch(`${base}${caminho}`);
    assert.equal(n.status, 404, caminho);
    assert.match(await n.text(), /Evento não encontrado/);
  }
});
