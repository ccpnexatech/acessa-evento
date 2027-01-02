/** Feature 14 com Postgres real: o evento nasce só com o nome e vai ganhando dia, lugar e peças (ADR 0060). */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { subirApp } from '../apoio/app.ts';
import type { AppDeTeste } from '../apoio/app.ts';

let app: AppDeTeste;
let ana: string;
let bia: string;
const EV = '/organizador/eventos/mostra';
type Lista = { itens: Record<string, unknown>[] };
const dia = (soma: number): string => new Date(Date.now() + soma * 86_400_000).toISOString().slice(0, 10);
const evento = async () => (await app.pedir<{ evento: Record<string, unknown> }>('GET', EV, ana)).corpo.evento;

before(async () => {
  app = await subirApp();
  ana = await app.entrar('ana@exemplo.com.br', 'Ana');
  bia = await app.entrar('bia@exemplo.com.br', 'Bia');
  const org = (await app.pedir<{ id: string }>('POST', '/organizador/organizacoes', ana, { nome: 'Ana' })).corpo.id;
  await app.pedir('POST', `/organizador/organizacoes/${org}/eventos`, ana,
    { nome: 'Mostra Arte do Barro', slug: 'mostra', inicio: dia(90), fim: dia(90), local: 'A definir', tipo: 'feira', arte: 'quadros', semDia: true, semLugar: true });
});
after(() => app.fechar());

test('o rascunho diz o que falta e não abre sem dia e lugar', async () => {
  const novo = await evento();
  assert.deepEqual([novo['semDia'], novo['semLugar'], novo['pecas'], novo['ajustes']], [true, true, [], []]);
  await app.pedir('POST', `${EV}/tipos-ingresso`, ana, { nome: 'Entrada', precoCentavos: 0, vagas: 10 });
  const recusa = await app.pedir<{ titulo: string }>('POST', `${EV}/abrir`, ana);
  assert.deepEqual([recusa.status, recusa.corpo.titulo], [409, 'Falta dizer o dia e o lugar.']);
  assert.equal((await app.pedir('PATCH', EV, ana, { inicio: dia(20), fim: dia(21), abre: '09:00', fecha: '18:00', semDia: false })).status, 204);
  assert.equal((await app.pedir('PATCH', EV, ana, { local: 'Casa do Artesão', endereco: 'Rua das Flores, 10', semLugar: false, recursosOferecidos: ['libras', 'lugar_calmo'] })).status, 204);
  assert.deepEqual((await app.pedir('POST', `${EV}/abrir`, ana)).corpo, { situacao: 'em_conferencia' });
});

test('peças e ajustes ficam no evento; peça que não existe é recusada', async () => {
  assert.equal((await app.pedir('PATCH', EV, ana, { pecas: ['expositores', 'cupom'], ajustes: ['cupom.1=sim'] })).status, 204);
  assert.deepEqual([(await evento())['pecas'], (await evento())['ajustes']], [['expositores', 'cupom'], ['cupom.1=sim']]);
  assert.equal((await app.pedir('PATCH', EV, ana, { pecas: ['foguete'] })).status, 422);
});

test('os itens das peças são só da equipe; o público vê o expositor sem o contrato', async () => {
  const criar = (corpo: Record<string, unknown>) => app.pedir<{ id: string }>('POST', `${EV}/itens-da-peca`, ana, corpo);
  assert.equal((await criar({ peca: 'expositores', primeiro: 'Cerâmica Dona Lúcia', segundo: 'A2', escolha: 'Convidado' })).status, 201);
  const cupom = (await criar({ peca: 'cupom', primeiro: 'AMIGOS', segundo: '20', terceiro: '50', escolha: 'Todos' })).corpo.id;
  assert.equal((await app.pedir<Lista>('GET', `${EV}/itens-da-peca`, ana)).corpo.itens.length, 2);
  assert.equal((await app.pedir('PATCH', `${EV}/itens-da-peca/${cupom}`, ana, { segundo: '30' })).status, 200);
  assert.ok([403, 404].includes((await app.pedir('GET', `${EV}/itens-da-peca`, bia)).status));
  await app.dono("select conferir_evento('mostra')");
  const pagina = (await app.pedir<Record<string, unknown>>('GET', '/eventos/mostra')).corpo;
  assert.deepEqual(pagina['expositores'], [{ nome: 'Cerâmica Dona Lúcia', estande: 'A2' }]);
  assert.ok(!JSON.stringify(pagina).includes('AMIGOS'));
  assert.deepEqual((await app.pedir<Lista>('GET', `${EV}/itens-da-peca`, bia)).corpo.itens, []);
  await app.pedir('PATCH', EV, ana, { ajustes: ['expositores.0=nao'] });
  assert.deepEqual((await app.pedir<Record<string, unknown>>('GET', '/eventos/mostra')).corpo['expositores'], []);
});

test('a atividade guarda quem fala e a ligação com a agenda acompanha', async () => {
  const pessoa = (await app.pedir<{ id: string }>('POST', `${EV}/palestrantes`, ana, { nome: 'Bruno Lima', cargo: 'Professor', situacao: 'pronto' })).corpo.id;
  const sala = (await app.pedir<{ id: string }>('POST', `${EV}/salas`, ana, { nome: 'Sala 1', capacidade: 60 })).corpo.id;
  const inicio = `${dia(20)}T12:00:00.000Z`, fim = `${dia(20)}T13:00:00.000Z`;
  const criada = await app.pedir<{ id: string }>('POST', `${EV}/atividades`, ana, { titulo: 'Abertura', inicio, fim, salaId: sala, quemFala: [pessoa], recursos: ['libras'] });
  assert.equal(criada.status, 201);
  const quemFala = () => app.dono<{ nome: string }>('select p.nome from atividade_palestrante ap join palestrante p on p.id = ap.palestrante_id where ap.atividade_id = $1', [criada.corpo.id]);
  assert.deepEqual(await quemFala(), [{ nome: 'Bruno Lima' }]);
  await app.pedir('PATCH', `${EV}/atividades/${criada.corpo.id}`, ana, { quemFala: [] });
  assert.deepEqual(await quemFala(), []);
  // Mudou o dia do evento: a atividade vai junto, na mesma hora.
  await app.pedir('PATCH', EV, ana, { inicio: dia(22), fim: dia(23) });
  const { itens } = (await app.pedir<Lista>('GET', `${EV}/atividades`, ana)).corpo;
  assert.equal(new Date(String(itens[0]?.['inicio'])).toISOString(), `${dia(22)}T12:00:00.000Z`);
});

test('o convite guarda o nome, e o aviso só para quem entrou não chega a quem falta', async () => {
  const convite = await app.pedir<{ id: string }>('POST', `${EV}/convites`, ana, { nome: 'Joana Reis', email: 'joana@exemplo.com.br', papeis: ['credenciamento'] });
  assert.equal(convite.status, 201);
  const { convites } = (await app.pedir<{ convites: { nome: string }[] }>('GET', `${EV}/equipe`, ana)).corpo;
  assert.equal(convites[0]?.nome, 'Joana Reis');
  const tipo = (await app.pedir<Lista>('GET', `${EV}/tipos-ingresso`, ana)).corpo.itens[0]?.['id'];
  const inscricao = await fetch(`${app.base}/eventos/mostra/inscricoes`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${bia}`, 'idempotency-key': 'montar-evento-bia-01' },
    body: JSON.stringify({ tipoIngressoId: tipo, metodo: 'pix', recursos: [] }),
  });
  assert.equal(inscricao.status, 201);
  const avisar = (titulo: string, para: string) => app.pedir('POST', `${EV}/avisos`, ana, { titulo, corpo: 'Recado de teste', para });
  assert.deepEqual([(await avisar('Para todos', 'todos')).status, (await avisar('Quem entrou', 'quem_entrou')).status, (await avisar('Quem falta', 'quem_falta')).status], [201, 201, 201]);
  const { avisos } = (await app.pedir<{ avisos: { titulo: string }[] }>('GET', '/avisos', bia)).corpo;
  assert.deepEqual(avisos.map(({ titulo }) => titulo).sort(), ['Para todos', 'Quem falta']);
});
