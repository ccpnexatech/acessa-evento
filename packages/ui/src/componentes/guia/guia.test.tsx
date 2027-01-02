/** O relógio da demonstração anda sozinho, para quando pedem e respeita quem pediu menos movimento (ADR 0060). */
import { act, renderHook } from '@testing-library/react-native';
import { bolinhaEm, resultadoEm } from './modelo.ts';
import type { Guia } from './modelo.ts';
import { useRelogioDoGuia } from './useRelogioDoGuia.ts';

const GUIA: Guia = { titulo: 'Novo', onde: 'na página', campos: [
  { nome: 'Nome', exemplo: '5 km', legenda: 'Curto.', lugar: 'titulo', resultado: '5 km' },
  { nome: 'Chegada', exemplo: 'Praça', legenda: 'Onde.', lugar: 'dono', resultado: 'Na praça' },
] };

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());
const passar = async (vezes: number) => { for (let vez = 0; vez < vezes; vez += 1) await act(async () => { await jest.advanceTimersByTimeAsync(1500); }); };

it('anda de passo em passo, para, continua e volta ao começo', async () => {
  const { result } = await renderHook(() => useRelogioDoGuia(2, false));
  await passar(1);
  expect([result.current.passo, result.current.rotulo]).toEqual([1, 'Pausar']);
  await act(async () => result.current.outro());
  await passar(3);
  expect([result.current.passo, result.current.rotulo]).toEqual([1, 'Continuar']);
  await act(async () => result.current.outro());
  await passar(3);
  expect([result.current.passo, result.current.fim, result.current.rotulo]).toEqual([4, true, 'Ver de novo']);
  await act(async () => result.current.outro());
  expect(result.current.passo).toBe(0);
});

it('com menos movimento, só anda quando a pessoa toca', async () => {
  const { result } = await renderHook(() => useRelogioDoGuia(2, true));
  await passar(3);
  expect(result.current.passo).toBe(0);
  await act(async () => result.current.outro());
  expect([result.current.passo, result.current.rotulo]).toEqual([2, 'Próximo']);
});

it('a bolinha leva cada resposta ao lugar dela', () => {
  expect([resultadoEm(GUIA, 'titulo', 0), resultadoEm(GUIA, 'titulo', 1), resultadoEm(GUIA, 'dono', 4)]).toEqual(['', '5 km', 'Na praça']);
  expect(bolinhaEm(GUIA, 1).y).toBeGreaterThan(bolinhaEm(GUIA, 0).y);
  expect(bolinhaEm(GUIA, 4).x).toBe(316);
});
