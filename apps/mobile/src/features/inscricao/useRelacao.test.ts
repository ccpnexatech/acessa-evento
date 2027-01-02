import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ApiParticipacao, Relacao } from '../../shared/participacao/api';
import { useRelacao } from './useRelacao';

const SALVO: Relacao = { salvo: true, espera: null, foi: false, opiniao: null, ingresso: null };

it('tocar em Salvar antes de a página carregar não inverte a escolha: um evento já salvo sai dos salvos', async () => {
  let responder: (relacao: Relacao) => void = () => undefined;
  const resposta = new Promise<Relacao>((pronto) => { responder = pronto; });
  const salvar = jest.fn(async () => undefined);
  const api = { relacao: () => resposta, salvar } as unknown as ApiParticipacao;
  const { result } = await renderHook(() => useRelacao('feira', api, jest.fn()));
  await act(async () => result.current.salvar());
  expect(salvar).not.toHaveBeenCalled();
  await act(async () => responder(SALVO));
  await waitFor(() => expect(salvar).toHaveBeenCalledWith('feira', false));
  expect(result.current.salvo).toBe(false);
});
