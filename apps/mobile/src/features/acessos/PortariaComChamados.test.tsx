/** 15-chamar-a-equipe.feature: o lado da equipe, na portaria. */
import { Text, View } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import type { ApiChamados } from '../../shared/chamados/api';
import { chamadosFalsos, DAVI, RITA } from '../../shared/chamados/fixtures';
import { PortariaComChamados } from './PortariaComChamados';

async function montar(api: ApiChamados = chamadosFalsos()) {
  const aoChegar = jest.fn();
  await render(<ProvedorKit><PortariaComChamados api={api} slug="feira" aoChegar={aoChegar} onSair={jest.fn()} agora={() => Date.parse('2027-01-10T12:10:00Z')} leitor={(navegacao) => <View><Text>Câmera</Text>{navegacao}</View>} /></ProvedorKit>);
  return { api, aoChegar };
}
const tocar = async (nome: string, papel: 'button' | 'tab' = 'button') => { await fireEvent.press(await screen.findByRole(papel, { name: nome })); };

it('a pílula diz quantos esperam, e o celular vibra quando alguém chama', async () => {
  const { aoChegar } = await montar();
  expect(await screen.findByRole('tab', { name: 'Chamados, 2 esperando' })).toBeTruthy();
  expect(aoChegar).toHaveBeenCalledTimes(1);
});

it('"Eu vou" abre a página com o lugar e como falar', async () => {
  const doEvento = jest.fn().mockResolvedValueOnce([RITA]).mockResolvedValue([{ ...RITA, situacao: 'a_caminho', souEu: true, quemVai: 'Bia' }]);
  const { api } = await montar(chamadosFalsos({ doEvento }));
  await tocar('Chamados, 1 esperando', 'tab');
  expect(screen.getByText('Sala 2, chamou há 10 min')).toBeTruthy();
  await tocar('Eu vou');
  expect(api.atender).toHaveBeenCalledWith('rita', 'vou');
  expect(await screen.findByRole('header', { name: 'Sala 2' })).toBeTruthy();
  expect(screen.getByText('Rita Campos espera na')).toBeTruthy();
  expect(screen.getByText('Fale em Libras')).toBeTruthy();
  await tocar('Já achei');
  expect(api.atender).toHaveBeenLastCalledWith('rita', 'achei');
});

it('responde quem mandou mensagem', async () => {
  const { api } = await montar(chamadosFalsos({ doEvento: jest.fn(async () => [DAVI]) }));
  await tocar('Chamados, 1 esperando', 'tab');
  await tocar('Responder');
  await fireEvent.changeText(await screen.findByLabelText('Mensagem'), 'No balcão.');
  await tocar('Mandar');
  await waitFor(() => expect(api.responder).toHaveBeenCalledWith('davi', 'No balcão.'));
  expect(await screen.findByLabelText('Você: No balcão.')).toBeTruthy();
});

it('sem ninguém esperando, diz isso', async () => {
  await montar(chamadosFalsos({ doEvento: jest.fn(async () => []) }));
  await tocar('Chamados', 'tab');
  expect(screen.getByRole('header', { name: 'Ninguém esperando' })).toBeTruthy();
});
