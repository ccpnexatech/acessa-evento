import { ErroApi } from '../../shared/api/cliente';
import { cofreEmMemoria } from '../../shared/armazenamento/cofre';
import { EVENTO, OUTRO, semRede } from './fixtures';
import { cidadesDaLista, filtrarLocal } from './filtrosDaVitrine';
import { CHAVE_VITRINE, eventosComCopia } from './sincronizacao';

const agora = () => new Date('2026-06-20T12:00:00Z');

test('com internet, a lista vira cópia', async () => {
  const cofre = cofreEmMemoria();
  const eventos = jest.fn(async () => [EVENTO, OUTRO]);
  expect(await eventosComCopia({ eventos }, cofre, agora)).toEqual({ eventos: [EVENTO, OUTRO], salvaEm: null });
  expect(JSON.parse(cofre.conteudo.get(CHAVE_VITRINE) ?? '{}')).toEqual({ eventos: [EVENTO, OUTRO], salvaEm: '2026-06-20T12:00:00.000Z' });
});

test('sem internet, mostra a cópia com a hora', async () => {
  const cofre = cofreEmMemoria();
  await eventosComCopia({ eventos: async () => [EVENTO, OUTRO] }, cofre, agora);
  const offline = { eventos: jest.fn(async () => { throw semRede(); }) };
  expect(await eventosComCopia(offline, cofre)).toEqual({ eventos: [EVENTO, OUTRO], salvaEm: '2026-06-20T12:00:00.000Z' });
});

test('sem cópia, ou com outro erro, o erro segue', async () => {
  await expect(eventosComCopia({ eventos: async () => { throw semRede(); } }, cofreEmMemoria())).rejects.toThrow('Sem internet.');
  const cofre = cofreEmMemoria();
  await eventosComCopia({ eventos: async () => [EVENTO] }, cofre);
  await expect(eventosComCopia({ eventos: async () => { throw new ErroApi(500, 'erro_interno', 'Falhou.'); } }, cofre)).rejects.toThrow('Falhou.');
});

test('a busca filtra sem acento por nome, local e assunto, e junta o que precisa ter com a cidade', () => {
  const lista = [EVENTO, OUTRO];
  const nada = { recursos: [], cidade: null, texto: '' };
  expect(filtrarLocal(lista, nada)).toHaveLength(2);
  expect(filtrarLocal(lista, { ...nada, recursos: ['libras', 'legenda'] })).toEqual([EVENTO]);
  expect(filtrarLocal(lista, { ...nada, texto: 'JUAZEIRO' })).toEqual([OUTRO]);
  expect(filtrarLocal(lista, { ...nada, cidade: 'Juazeiro do Norte' })).toEqual([OUTRO]);
  expect(filtrarLocal(lista, { ...nada, texto: 'nada parecido' })).toEqual([]);
  expect(cidadesDaLista([EVENTO, OUTRO, { ...OUTRO, local: 'Praça, Juazeiro do Norte' }])[0]).toBe('Juazeiro do Norte');
});
