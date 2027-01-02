/** 15-chamar-a-equipe.feature: o lado de quem está no evento. */
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import type { ApiChamados } from '../../shared/chamados/api';
import { chamadosFalsos, LIVRE } from '../../shared/chamados/fixtures';
import { FluxoAjuda } from './FluxoAjuda';

const FEIRA = { slug: 'feira', nome: 'Feira Nordeste' };
async function montar(api: ApiChamados = chamadosFalsos(), evento: typeof FEIRA | null = FEIRA) {
  await render(<ProvedorKit><FluxoAjuda api={api} evento={evento} interesses={{ recursos: ['libras'], tipos: [] }} onVoltar={jest.fn()} onEscrever={jest.fn()} onResolver={jest.fn()} /></ProvedorKit>);
  return api;
}
const tocar = async (nome: string, papel: 'button' | 'radio' = 'button') => { await fireEvent.press(await screen.findByRole(papel, { name: nome })); };

it('fora dos dias do evento, não promete equipe', async () => {
  const api = await montar(chamadosFalsos(), null);
  expect(screen.queryByRole('button', { name: 'Chamar a equipe' })).toBeNull();
  expect(api.meu).not.toHaveBeenCalled();
});

it('chama a equipe dizendo onde está e o que ajuda', async () => {
  const api = await montar();
  await tocar('Chamar a equipe');
  await tocar('Chamar');
  expect(screen.getByText('Escolha um lugar.')).toBeTruthy();
  await tocar('Sala 2', 'radio');
  expect(screen.getByText(/o que ajuda você: Libras\./)).toBeTruthy();
  await tocar('Chamar');
  expect(api.chamar).toHaveBeenCalledWith('feira', 'Sala 2', ['libras']);
  expect(await screen.findByRole('header', { name: 'A equipe já sabe' })).toBeTruthy();
});

it('diz quem vem e termina quando a pessoa foi achada', async () => {
  const api = await montar(chamadosFalsos({ meu: jest.fn(async () => ({ ...LIVRE, chamado: { id: 'meu', lugar: 'Sala 2', situacao: 'a_caminho' as const, quemVai: 'Bia' } })) }));
  expect(await screen.findByRole('header', { name: 'Bia vai até você' })).toBeTruthy();
  expect(screen.getByText('Fique na Sala 2.')).toBeTruthy();
  await tocar('Já me acharam');
  expect(api.encerrar).toHaveBeenCalledWith('feira');
  expect(await screen.findByRole('header', { name: 'Ajuda' })).toBeTruthy();
});

it('manda mensagem pronta e escrita', async () => {
  const api = await montar();
  await tocar('Mandar mensagem');
  await tocar('Onde tem água?', 'radio');
  expect(api.escrever).toHaveBeenCalledWith('feira', 'Onde tem água?');
  expect(await screen.findByLabelText('Você: Onde tem água?')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Mensagem'), 'Obrigada');
  await tocar('Mandar');
  expect(api.escrever).toHaveBeenLastCalledWith('feira', 'Obrigada');
});
