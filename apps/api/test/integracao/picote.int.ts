/** Features 12 e 13 com Postgres real: do primeiro evento conferido à desistência, à espera e ao cancelamento. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { subirApp } from '../apoio/app.ts';
import type { AppDeTeste } from '../apoio/app.ts';

let app: AppDeTeste;
let ana: string;
let bia: string;
let caio: string;
let dora: string;
let org: string;
const EV = '/organizador/eventos/roda-de-libras';
interface Eu { salvo: boolean; foi: boolean; espera: { posicao: number; chamadaAte: string | null } | null; opiniao: { nota: number } | null; ingresso: { id: string; desistirAte: string | null; certificado: boolean } | null }

const dia = (soma: number): string => new Date(Date.now() + soma * 86_400_000).toISOString().slice(0, 10);
const eu = async (quem: string): Promise<Eu> => (await app.pedir<Eu>('GET', '/eventos/roda-de-libras/eu', quem)).corpo;

async function inscrever(quem: string): Promise<{ status: number; codigo?: string }> {
  const [tipo] = await app.dono<{ id: string }>("select t.id from tipo_ingresso t join evento e on e.id = t.evento_id where e.slug = 'roda-de-libras'");
  const resposta = await fetch(`${app.base}/eventos/roda-de-libras/inscricoes`, {
    method: 'POST', headers: { authorization: `Bearer ${quem}`, 'content-type': 'application/json', 'idempotency-key': randomUUID() },
    body: JSON.stringify({ tipoIngressoId: tipo?.id, recursos: [], metodo: 'pix' }),
  });
  return { status: resposta.status, ...(await resposta.json() as { codigo?: string }) };
}

before(async () => {
  app = await subirApp();
  ana = await app.entrar('ana@exemplo.com.br', 'Ana');
  bia = await app.entrar('bia@exemplo.com.br', 'Bia');
  caio = await app.entrar('caio@exemplo.com.br', 'Caio');
  dora = await app.entrar('dora@exemplo.com.br', 'Dora');
  org = (await app.pedir<{ id: string }>('POST', '/organizador/organizacoes', ana, { nome: 'Coletivo Mãos' })).corpo.id;
  await app.pedir('POST', `/organizador/organizacoes/${org}/eventos`, ana,
    { nome: 'Roda de Libras', slug: 'roda-de-libras', inicio: dia(10), fim: dia(10), local: 'Praça', arte: 'libras' });
});
after(() => app.fechar());

test('primeiro evento passa pela conferência; o segundo da mesma organização abre na hora', async () => {
  const semVaga = await app.pedir<{ titulo: string }>('POST', `${EV}/abrir`, ana);
  assert.deepEqual([semVaga.status, semVaga.corpo.titulo], [409, 'Falta dizer quantas vagas tem.']);
  const tipo = (await app.pedir<{ id: string }>('POST', `${EV}/tipos-ingresso`, ana, { nome: 'Entrada', precoCentavos: 5000, vagas: 2 })).corpo.id;
  assert.match((await app.pedir<{ titulo: string }>('POST', `${EV}/abrir`, ana)).corpo.titulo, /só eventos de graça/);
  await app.pedir('PATCH', `${EV}/tipos-ingresso/${tipo}`, ana, { precoCentavos: 0 });
  assert.deepEqual((await app.pedir('POST', `${EV}/abrir`, ana)).corpo, { situacao: 'em_conferencia' });
  // Nem por fora: publicar direto também espera a conferência. Quem não é da administração não abre.
  assert.equal((await app.pedir('PATCH', EV, ana, { publicado: true })).status, 409);
  assert.ok([403, 404].includes((await app.pedir('POST', `${EV}/abrir`, bia)).status));
  await app.dono("select conferir_evento('roda-de-libras')");
  const vitrine = (await app.pedir<{ eventos: { slug: string; arte: string; menorPrecoCentavos: number; esgotado: boolean }[] }>('GET', '/eventos')).corpo.eventos[0];
  assert.deepEqual([vitrine?.slug, vitrine?.arte, vitrine?.menorPrecoCentavos, vitrine?.esgotado], ['roda-de-libras', 'libras', 0, false]);
  await app.pedir('POST', `/organizador/organizacoes/${org}/eventos`, ana, { nome: 'Segunda roda', slug: 'segunda-roda', inicio: dia(20), fim: dia(20), local: 'Praça', abre: '15:00' });
  await app.pedir('POST', '/organizador/eventos/segunda-roda/tipos-ingresso', ana, { nome: 'Entrada', precoCentavos: 0, vagas: 5 });
  assert.deepEqual((await app.pedir('POST', '/organizador/eventos/segunda-roda/abrir', ana)).corpo, { situacao: 'aberto' });
});

test('hora, endereço e como é cada recurso chegam à página do evento (ADR 0058)', async () => {
  assert.equal((await app.pedir('PATCH', EV, ana, { abre: '9 da manhã' })).status, 422);
  assert.equal((await app.pedir('PATCH', EV, ana, { abre: '09:00', fecha: '18:30', endereco: 'Rua das Flores, 10', portao: 'Portão B, sem degraus', detalheLibras: 'Em todas as rodas' })).status, 204);
  const pagina = (await app.pedir<Record<string, unknown>>('GET', '/eventos/roda-de-libras')).corpo;
  assert.deepEqual([pagina['abre'], pagina['fecha'], pagina['endereco'], pagina['portao']], ['09:00', '18:30', 'Rua das Flores, 10', 'Portão B, sem degraus']);
  assert.equal((pagina['detalhes'] as { libras: string }).libras, 'Em todas as rodas');
});

test('salvar e tirar dos salvos é só de quem salvou', async () => {
  assert.equal((await app.pedir('PUT', '/eventos/roda-de-libras/salvo', bia)).status, 204);
  assert.deepEqual((await app.pedir('GET', '/salvos', bia)).corpo, { salvos: ['roda-de-libras'] });
  assert.deepEqual((await app.pedir('GET', '/salvos', caio)).corpo, { salvos: [] });
  assert.equal((await app.pedir('DELETE', '/eventos/roda-de-libras/salvo', bia)).status, 204);
  assert.equal((await eu(bia)).salvo, false);
});

test('lotou: a espera anda quando alguém desiste, e a vaga fica presa para quem foi chamado', async () => {
  assert.equal((await app.pedir('PUT', '/eventos/roda-de-libras/espera', dora)).status, 409); // ainda há vaga
  assert.equal((await inscrever(bia)).status, 201);
  assert.equal((await inscrever(ana)).status, 201);
  assert.equal((await inscrever(caio)).status, 409);
  assert.equal((await app.pedir<Eu>('PUT', '/eventos/roda-de-libras/espera', caio)).corpo.espera?.posicao, 1);
  assert.equal((await app.pedir<Eu>('PUT', '/eventos/roda-de-libras/espera', dora)).corpo.espera?.posicao, 2);
  const ingresso = (await eu(bia)).ingresso;
  assert.equal(ingresso?.desistirAte, dia(10));
  assert.equal((await app.pedir('POST', `/ingressos/${ingresso?.id}/desistir`, caio)).status, 403);
  assert.deepEqual((await app.pedir('POST', `/ingressos/${ingresso?.id}/desistir`, bia)).corpo, { devolvidoCentavos: 0 });
  assert.deepEqual(app.emails.map((email) => [email.para, email.assunto]), [['caio@exemplo.com.br', 'Abriu uma vaga no Roda de Libras']]);
  assert.ok((await eu(caio)).espera?.chamadaAte);
  assert.equal((await eu(dora)).espera?.posicao, 1);
  assert.equal((await inscrever(dora)).status, 409); // a vaga é do Caio
  assert.equal((await inscrever(caio)).status, 201);
  assert.equal((await eu(caio)).espera, null);
});

test('quem foi chamado e não respondeu perde a vez para o próximo', async () => {
  const ingresso = (await eu(ana)).ingresso;
  await app.dono("insert into lista_espera (pessoa_id, evento_id, criada_em) select $1, id, now() - interval '1 day' from evento where slug = 'roda-de-libras'",
    [await app.pessoaDe('bia@exemplo.com.br')]);
  await app.pedir('POST', `/ingressos/${ingresso?.id}/desistir`, ana);
  await app.dono("update lista_espera set chamada_ate = now() - interval '1 minute' where chamada_ate is not null");
  assert.equal((await eu(bia)).espera, null);
  assert.ok((await eu(dora)).espera?.chamadaAte);
  assert.equal((await app.pedir('DELETE', '/eventos/roda-de-libras/espera', dora)).status, 204);
  assert.equal((await app.dono<{ ocupadas: number }>("select ocupadas from tipo_ingresso t join evento e on e.id = t.evento_id where slug = 'roda-de-libras'"))[0]?.ocupadas, 1);
});

test('a equipe vê quem vai, reenvia o ingresso, e quem é de fora não vê', async () => {
  const lista = await app.pedir<{ pessoas: { id: string; nome: string; entrou: boolean; devolvido: boolean }[] }>('GET', `${EV}/pessoas?q=caio`, ana);
  assert.deepEqual(lista.corpo.pessoas.map((pessoa) => [pessoa.nome, pessoa.entrou, pessoa.devolvido]), [['Caio', false, false]]);
  assert.equal((await app.pedir('GET', `${EV}/pessoas`, bia)).status, 403);
  assert.deepEqual((await app.pedir('POST', `${EV}/pessoas/${lista.corpo.pessoas[0]?.id}/reenviar`, ana)).corpo, { avisados: 1 });
  assert.equal(app.emails.at(-1)?.para, 'caio@exemplo.com.br');
  const semana = (await app.pedir<{ dias: { novos: number }[]; opinioes: unknown[] }>('GET', `${EV}/semana`, ana)).corpo;
  assert.deepEqual([semana.dias.length, semana.dias.at(-1)?.novos, semana.opinioes], [7, 1, []]);
});

test('denúncia é anônima para a equipe e precisa de motivo da lista', async () => {
  assert.equal((await app.pedir('POST', '/eventos/roda-de-libras/denuncias', bia, { motivo: 'nao_existe' })).status, 204);
  assert.equal((await app.pedir('POST', '/eventos/roda-de-libras/denuncias', bia, { motivo: 'nao_gostei' })).status, 422);
});

test('adiar move o dia, avisa no app e por e-mail, e o ingresso continua valendo', async () => {
  const adiado = await app.pedir('POST', `${EV}/adiar`, ana, { inicio: dia(17), fim: dia(17), motivo: 'Chuva forte' });
  assert.deepEqual(adiado, { status: 200, corpo: { avisados: 1 } });
  const avisos = (await app.pedir<{ avisos: { id: string; titulo: string; lido: boolean }[] }>('GET', '/avisos', caio)).corpo.avisos;
  assert.deepEqual(avisos.map((aviso) => [aviso.titulo, aviso.lido]), [['Mudou de dia', false]]);
  await app.pedir('POST', '/avisos/lidos', caio, { ids: avisos.map((aviso) => aviso.id) });
  assert.equal((await app.pedir<{ avisos: { lido: boolean }[] }>('GET', '/avisos', caio)).corpo.avisos[0]?.lido, true);
  assert.deepEqual((await app.pedir('GET', '/avisos', bia)).corpo, { avisos: [] });
  const evento = (await app.pedir<{ inicio: string; inicioAnterior: string; situacao: string }>('GET', '/eventos/roda-de-libras')).corpo;
  assert.deepEqual([evento.inicio, evento.inicioAnterior, evento.situacao], [dia(17), dia(10), 'adiado']);
});

test('opinião e certificado só depois de entrar no evento', async () => {
  const ingresso = (await eu(caio)).ingresso;
  assert.equal((await app.pedir('PUT', '/eventos/roda-de-libras/opiniao', caio, { nota: 5 })).status, 403);
  await app.dono('insert into checkin (id, evento_id, ingresso_id, portao, feito_em, metodo) select $2, evento_id, id, $3, now(), $4 from ingresso where id = $1', [ingresso?.id, randomUUID(), 'Entrada', 'qr']);
  assert.equal((await app.pedir('PUT', '/eventos/roda-de-libras/opiniao', caio, { nota: 5, texto: 'Muito bom' })).status, 204);
  assert.equal((await eu(caio)).opiniao?.nota, 5);
  assert.equal((await app.pedir('POST', `/ingressos/${ingresso?.id}/desistir`, caio)).status, 409); // já usou
  assert.equal((await app.pedir('GET', `/c/${ingresso?.id}`)).status, 404); // o evento ainda não acabou
  await app.pedir('PATCH', EV, ana, { horasCertificado: 4 });
  await app.dono("update evento set inicio = current_date - 2, fim = current_date - 2 where slug = 'roda-de-libras'");
  assert.equal((await eu(caio)).ingresso?.certificado, true);
  const pagina = await app.pedir<string>('GET', `/c/${ingresso?.id}`);
  assert.equal(pagina.status, 200);
  assert.match(pagina.corpo, /Caio[\s\S]*Roda de Libras[\s\S]*4 horas/);
});

test('cancelar tira da vitrine, avisa quem ia e não volta atrás', async () => {
  assert.equal((await app.pedir('POST', `${EV}/cancelar`, bia, { motivo: 'Quero' })).status, 403);
  assert.deepEqual((await app.pedir('POST', `${EV}/cancelar`, ana, { motivo: 'Sem espaço' })).corpo, { avisados: 1 });
  const vitrine = (await app.pedir<{ eventos: { slug: string }[] }>('GET', '/eventos')).corpo.eventos;
  assert.equal(vitrine.some((evento) => evento.slug === 'roda-de-libras'), false);
  assert.equal((await app.pedir('POST', `${EV}/abrir`, ana)).status, 409);
});

test('peças opcionais aparecem na página do evento', async () => {
  const S = '/organizador/eventos/segunda-roda';
  assert.equal((await app.pedir('POST', `${S}/patrocinadores`, ana, { nome: 'Padaria Sol', nivel: 'principal' })).status, 201);
  assert.equal((await app.pedir('POST', `${S}/percursos`, ana, { nome: '5 km', largada: 'Praça' })).status, 201);
  assert.equal((await app.pedir('POST', `${S}/retiradas`, ana, { lugar: 'Loja', quando: 'Sexta, 9h às 18h' })).status, 201);
  assert.ok([403, 404].includes((await app.pedir('POST', `${S}/percursos`, bia, { nome: 'x', largada: 'yy' })).status));
  const evento = (await app.pedir<{ patrocinadores: unknown[]; percursos: { nome: string }[]; retiradas: unknown[] }>('GET', '/eventos/segunda-roda')).corpo;
  assert.deepEqual([evento.patrocinadores.length, evento.percursos[0]?.nome, evento.retiradas.length], [1, '5 km', 1]);
});
