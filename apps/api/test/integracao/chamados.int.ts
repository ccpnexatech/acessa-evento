/** Feature 15 com Postgres real: quem vai chama a equipe e conversa com ela no dia do evento (ADR 0061). */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { subirApp } from '../apoio/app.ts';
import type { AppDeTeste } from '../apoio/app.ts';

let app: AppDeTeste;
let ana: string;
let bia: string;
let caio: string;
interface Situacao { lugares: string[]; chamado: { id: string; lugar: string | null; situacao: string; quemVai: string | null } | null; mensagens: { daEquipe: boolean; texto: string }[] }
interface Chamado { id: string; nome: string; lugar: string | null; ajudas: string[]; situacao: string; souEu: boolean; mensagem: string | null }
const MEU = '/eventos/roda/chamado';
const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza' }).format(new Date());
const fila = async () => (await app.pedir<{ chamados: Chamado[] }>('GET', '/eventos/roda/chamados', ana)).corpo.chamados;

before(async () => {
  app = await subirApp();
  ana = await app.entrar('ana@exemplo.com.br', 'Ana Lima');
  bia = await app.entrar('bia@exemplo.com.br', 'Bia Souza');
  caio = await app.entrar('caio@exemplo.com.br', 'Caio');
  const org = (await app.pedir<{ id: string }>('POST', '/organizador/organizacoes', ana, { nome: 'Coletivo' })).corpo.id;
  await app.pedir('POST', `/organizador/organizacoes/${org}/eventos`, ana, { nome: 'Roda', slug: 'roda', inicio: hoje, fim: hoje, local: 'Praça' });
  await app.pedir('POST', '/organizador/eventos/roda/salas', ana, { nome: 'Sala 2', capacidade: 30 });
  const tipo = (await app.pedir<{ id: string }>('POST', '/organizador/eventos/roda/tipos-ingresso', ana, { nome: 'Entrada', precoCentavos: 0, vagas: 5 })).corpo.id;
  await app.pedir('POST', '/organizador/eventos/roda/abrir', ana);
  await app.dono("select conferir_evento('roda')");
  await fetch(`${app.base}/eventos/roda/inscricoes`, {
    method: 'POST', headers: { authorization: `Bearer ${bia}`, 'content-type': 'application/json', 'idempotency-key': randomUUID() }, body: JSON.stringify({ tipoIngressoId: tipo, recursos: [], metodo: 'pix' }),
  });
});
after(() => app.fechar());

test('só quem tem ingresso chama, e só a equipe vê os chamados', async () => {
  assert.equal((await app.pedir('PUT', MEU, caio, { lugar: 'Sala 2' })).status, 403);
  assert.equal((await app.pedir('GET', '/eventos/roda/chamados', bia)).status, 403);
  assert.equal((await app.pedir('GET', MEU)).status, 401);
});

test('a pessoa chama, alguém da equipe vai e o chamado termina', async () => {
  assert.deepEqual((await app.pedir<Situacao>('GET', MEU, bia)).corpo, { lugares: ['Sala 2'], chamado: null, mensagens: [] });
  const chamado = (await app.pedir<Situacao>('PUT', MEU, bia, { lugar: 'Sala 2', ajudas: ['libras'] })).corpo.chamado;
  assert.deepEqual([chamado?.lugar, chamado?.situacao, chamado?.quemVai], ['Sala 2', 'esperando', null]);
  const [esperando] = await fila();
  assert.deepEqual([esperando?.nome, esperando?.lugar, esperando?.ajudas, esperando?.souEu], ['Bia Souza', 'Sala 2', ['libras'], false]);
  assert.equal((await app.pedir('PATCH', `/chamados/${chamado?.id}`, caio, { acao: 'vou' })).status, 403);
  assert.equal((await app.pedir('PATCH', `/chamados/${chamado?.id}`, ana, { acao: 'vou' })).status, 204);
  assert.equal((await app.pedir<Situacao>('GET', MEU, bia)).corpo.chamado?.quemVai, 'Ana');
  assert.equal((await fila())[0]?.souEu, true);
  assert.equal((await app.pedir('PATCH', `/chamados/${chamado?.id}`, ana, { acao: 'achei' })).status, 204);
  assert.equal((await app.pedir<Situacao>('GET', MEU, bia)).corpo.chamado, null);
  assert.deepEqual(await fila(), []);
  // O que ajuda a pessoa é dado de saúde: não fica guardado depois.
  assert.deepEqual(await app.dono('select ajudas from chamado'), [{ ajudas: [] }]);
});

test('a conversa vai e volta, e mensagem respondida sai da fila', async () => {
  const conversa = (await app.pedir<Situacao>('POST', `${MEU}/mensagens`, bia, { texto: 'Onde tem água?' })).corpo;
  assert.deepEqual([(await fila())[0]?.mensagem, (await fila())[0]?.lugar], ['Onde tem água?', null]);
  const caminho = `/chamados/${conversa.chamado?.id}/mensagens`;
  assert.equal((await app.pedir('POST', caminho, caio, { texto: 'Oi' })).status, 403);
  assert.deepEqual((await app.pedir('GET', caminho, caio)).corpo, { mensagens: [] });
  assert.equal((await app.pedir<Situacao>('POST', caminho, ana, { texto: 'No balcão.' })).corpo.mensagens.length, 2);
  assert.deepEqual(await fila(), []);
  assert.deepEqual((await app.pedir<Situacao>('GET', MEU, bia)).corpo.mensagens.map(({ daEquipe, texto }) => [daEquipe, texto]), [[false, 'Onde tem água?'], [true, 'No balcão.']]);
  assert.equal((await app.pedir('DELETE', MEU, bia)).status, 204);
});

test('fora dos dias do evento ninguém chama, e 30 dias depois a conversa é apagada', async () => {
  await app.dono("update evento set inicio = current_date - 40, fim = current_date - 40 where slug = 'roda'");
  assert.equal((await app.pedir('PUT', MEU, bia, { lugar: 'Sala 2' })).status, 409);
  await app.dono('select expurgar_chamados()');
  assert.deepEqual(await app.dono('select 1 from chamado'), []);
});
