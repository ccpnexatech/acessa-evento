import { act, renderHook } from '@testing-library/react-native';
import { usePuxar } from './usePuxar';

test('com recarga do useCarga, o giro dura até a carga terminar', async () => {
  const recarregar = jest.fn();
  const { result, rerender } = await renderHook(({ ativo }: { ativo: boolean }) => usePuxar(recarregar, ativo), { initialProps: { ativo: false } });
  expect(result.current.atualizando).toBe(false);
  await act(() => result.current.aoAtualizar());
  expect(recarregar).toHaveBeenCalledTimes(1);
  expect(result.current.atualizando).toBe(true);
  await rerender({ ativo: true });
  expect(result.current.atualizando).toBe(true);
  await rerender({ ativo: false });
  expect(result.current.atualizando).toBe(false);
});

test('carregar sem ter puxado não mostra o giro', async () => {
  const { result, rerender } = await renderHook(({ ativo }: { ativo: boolean }) => usePuxar(jest.fn(), ativo), { initialProps: { ativo: false } });
  await rerender({ ativo: true });
  expect(result.current.atualizando).toBe(false);
});

test('com recarga que devolve promessa, o giro para quando ela resolve, mesmo com erro', async () => {
  let fim: () => void = () => undefined;
  const recarregar = jest.fn(() => new Promise<void>((ok) => { fim = ok; }));
  const { result } = await renderHook(() => usePuxar(recarregar));
  await act(() => result.current.aoAtualizar());
  expect(result.current.atualizando).toBe(true);
  await act(async () => fim());
  expect(result.current.atualizando).toBe(false);

  const falha = jest.fn(() => Promise.reject(new Error('sem rede')));
  const r2 = await renderHook(() => usePuxar(falha));
  await act(async () => r2.result.current.aoAtualizar());
  expect(r2.result.current.atualizando).toBe(false);
});
