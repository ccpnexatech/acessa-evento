import { ErroApi } from '../../shared/api/cliente';
import { cofreEmMemoria } from '../../shared/armazenamento/cofre';
import { EVENTO, OUTRO, semRede } from './fixtures';
import { filtrarLocal } from './filtrosDaVitrine';
import { CHAVE_VITRINE, eventosComCopia } from './sincronizacao';

const agora = () => new Date('2026-06-20T12:00:00Z');

test('com internet, a lista sem filtro vira cópia; a filtrada não', async () => {
  const cofre = cofreEmMemoria();
  const eventos = jest.fn(async () => [EVENTO, OUTRO]);
  expect(await eventosComCopia({ eventos }, cofre, {}, agora)).toEqual({ eventos: [EVENTO, OUTRO], salvaEm: null });
  expect(JSON.parse(cofre.conteudo.get(CHAVE_VITRINE) ?? '{}')).toEqual({ eventos: [EVENTO, OUTRO], salvaEm: '2026-06-20T12:00:00.000Z' });
  eventos.mockResolvedValueOnce([EVENTO]);
  await eventosComCopia({ eventos }, cofre, { recurso: 'libras' }, agora);
  expect(JSON.parse(cofre.conteudo.get(CHAVE_VITRINE) ?? '{}').eventos).toHaveLength(2);
});

test('sem internet, mostra a cópia com a hora e aplica os filtros nela', async () => {
  const cofre = cofreEmMemoria();
  await eventosComCopia({ eventos: async () => [EVENTO, OUTRO] }, cofre, {}, agora);
  const offline = { eventos: jest.fn(async () => { throw semRede(); }) };
  expect(await eventosComCopia(offline, cofre)).toEqual({ eventos: [EVENTO, OUTRO], salvaEm: '2026-06-20T12:00:00.000Z' });
  expect((await eventosComCopia(offline, cofre, { recurso: 'libras' })).eventos).toEqual([EVENTO]);
});

test('sem cópia, ou com outro erro, o erro segue', async () => {
  await expect(eventosComCopia({ eventos: async () => { throw semRede(); } }, cofreEmMemoria())).rejects.toThrow('Sem internet.');
  const cofre = cofreEmMemoria();
  await eventosComCopia({ eventos: async () => [EVENTO] }, cofre);
  await expect(eventosComCopia({ eventos: async () => { throw new ErroApi(500, 'erro_interno', 'Falhou.'); } }, cofre)).rejects.toThrow('Falhou.');
});

test('filtro local busca sem acento em nome, local e assunto', () => {
  const lista = [EVENTO, OUTRO];
  expect(filtrarLocal(lista, {})).toHaveLength(2);
  expect(filtrarLocal(lista, { tipo: OUTRO.tipo ?? 'show' }).map((resumoEvento) => resumoEvento.slug)).toContain(OUTRO.slug);
  expect(filtrarLocal(lista, { busca: 'JUAZEIRO' }).map((resumoEvento) => resumoEvento.slug)).toEqual([OUTRO.slug]);
  expect(filtrarLocal(lista, { busca: 'nada parecido' })).toEqual([]);
});
