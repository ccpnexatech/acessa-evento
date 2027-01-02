/** Cuidar do evento depois de aberto (feature 13): a lista, quem vai, avisar, adiar e cancelar. */
import type { ReactElement } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { conducaoFalsa, PESSOA, RODA } from './fixtures';
import { abaDo, frasesDo } from './modelo';
import { periodosSugeridos } from './mudanca';
import { TelaDaConducao } from './TelaDaConducao';
import { TelaMeusEventos } from './TelaMeusEventos';

const ABERTO = { ...RODA, publicado: true, confirmados: 2 };
const noKit = (tela: ReactElement) => render(<ProvedorKit>{tela}</ProvedorKit>);
const tocar = async (nome: string | RegExp, papel: 'button' | 'radio' = 'button') => fireEvent.press(await screen.findByRole(papel, { name: nome }));
const abrir = async (tela: string, api = conducaoFalsa()) => { await noKit(<TelaDaConducao tela={tela} evento={ABERTO} api={api} onMudou={jest.fn()} onMeusEventos={jest.fn()} onVoltar={jest.fn()} />); return api; };

beforeEach(() => jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined));

it('as frases do ingresso dizem o que importa em cada momento', () => {
  const hoje = '2027-01-10';
  expect(frasesDo({ ...RODA, semDia: true }, hoje)).toEqual(['Só você vê', 'Falta o dia']);
  expect(frasesDo({ ...RODA, emConferencia: true }, hoje)[0]).toBe('Estamos conferindo');
  expect(frasesDo({ ...ABERTO, confirmados: 312, vagas: 400 }, hoje)).toEqual(['312 pessoas vão', 'Cabem mais 88']);
  expect(frasesDo({ ...ABERTO, confirmados: 1, vagas: 1 }, hoje)).toEqual(['1 pessoa vai', 'Lotou']);
  expect(frasesDo(ABERTO, '2027-05-01')).toEqual(['2 pessoas foram', '']);
  expect(abaDo({ ...RODA, situacao: 'cancelado' }, hoje)).toBe('foram');
  expect(periodosSugeridos(RODA, hoje).map(({ nome }) => nome)).toEqual(['20 e 21 de março', '27 e 28 de março', '10 e 11 de abril']);
});

it('meus eventos abre na aba que tem algo', async () => {
  const onAbrir = jest.fn();
  await noKit(<TelaMeusEventos api={conducaoFalsa()} hoje="2027-01-10" onAbrir={onAbrir} onCriar={jest.fn()} onVoltar={jest.fn()} />);
  await tocar(/^Roda de Libras.*Pronto para abrir/);
  expect(onAbrir).toHaveBeenCalledWith('roda-de-libras');
  await tocar('Abertos', 'radio');
  expect(screen.getByText('Nada aqui')).toBeTruthy();
});

it('quem vai: manda de novo e só devolve depois de confirmar', async () => {
  const api = await abrir('pessoas');
  await tocar(/^Bia Teste/);
  await tocar('Mandar o ingresso de novo');
  await screen.findByRole('button', { name: 'Ingresso mandado de novo' });
  await tocar(/^Devolver R\$.60$/);
  expect(api.devolver).not.toHaveBeenCalled();
  await tocar(/^Devolver R\$.60$/);
  await waitFor(() => expect(api.devolver).toHaveBeenCalledWith(PESSOA.id));
});

it('avisar: escolhe para quem e confirma com o número de pessoas', async () => {
  const api = await abrir('avisos', conducaoFalsa({ pessoas: jest.fn(async () => [{ ...PESSOA, entrou: true }]) }));
  await fireEvent.changeText(await screen.findByLabelText('Escreva o aviso'), 'A abertura é na Sala 4');
  await tocar(/^Quem já entrou, 1/, 'radio');
  await tocar('Avisar 1 pessoa');
  await tocar('Enviar agora');
  await waitFor(() => expect(api.avisar).toHaveBeenCalledWith('roda-de-libras', { titulo: 'Mudou a sala', corpo: 'A abertura é na Sala 4', para: 'quem_entrou', urgente: true }));
  await screen.findByRole('header', { name: 'Aviso enviado' });
});

it('adiar mantém a duração; cancelar diz que não tem volta', async () => {
  const api = await abrir('mudar');
  await tocar(/^27 e 28 de março/, 'radio');
  await tocar('Adiar o evento');
  await tocar('Adiar e avisar');
  await waitFor(() => expect(api.adiar).toHaveBeenCalledWith('roda-de-libras', { inicio: '2027-03-27', fim: '2027-03-28', motivo: 'Quem organiza mudou o dia.' }));
  await screen.findByRole('header', { name: 'Agora é em 27 e 28 de março' });
});

it('cancelar leva o motivo', async () => {
  const api = await abrir('mudar');
  await tocar('Cancelar', 'radio');
  await tocar('Motivo de saúde', 'radio');
  await tocar('Cancelar o evento');
  await screen.findByText(/Não dá para reabrir este evento/);
  await fireEvent.press(screen.getAllByRole('button', { name: 'Cancelar o evento' }).at(-1) as never);
  await waitFor(() => expect(api.cancelar).toHaveBeenCalledWith('roda-de-libras', 'Motivo de saúde'));
});
