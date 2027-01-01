/** Criar um evento em quatro perguntas (feature 07). */
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import type { ApiMontar } from './api';
import { FluxoOrganizar } from './FluxoOrganizar';

const apiFalsa = (parcial: Partial<ApiMontar> = {}): ApiMontar => ({
  organizacoes: jest.fn(async () => []),
  criarOrganizacao: jest.fn(async () => 'o9'),
  criarEvento: jest.fn(async (_organizacaoId, novoEvento) => novoEvento.slug),
  completar: jest.fn(async () => undefined),
  criarVagas: jest.fn(async () => undefined),
  ...parcial,
});
const montar = async (api: ApiMontar) => {
  const onPainel = jest.fn();
  await render(<ProvedorKit><FluxoOrganizar api={api} nomeDaPessoa="Rita Lima" onPainel={onPainel} onSair={jest.fn()} hoje="2026-12-20" /></ProvedorKit>);
  return { onPainel };
};
const tocar = (nome: string) => fireEvent.press(screen.getByRole('button', { name: nome }));
const escrever = (campo: string, texto: string) => fireEvent.changeText(screen.getByLabelText(campo), texto);

async function responder(recurso?: string) {
  await escrever('Nome do evento', 'Forró Pé de Serra');
  await fireEvent.press(screen.getByRole('radio', { name: 'Festa ou show' }));
  await tocar('Criar');
  await tocar('Dia e hora, falta escolher');
  await escrever('Dia', '10012027');
  await escrever('Abre às', '19h30');
  await tocar('Pronto');
  await tocar('Lugar, falta escolher');
  await escrever('Lugar', 'Praça, Fortaleza');
  if (recurso) await fireEvent.press(screen.getByRole('togglebutton', { name: recurso }));
  await tocar('Pronto');
  // Com uma coisa só faltando, "Continuar" leva direto a ela.
  await tocar('Continuar');
  await escrever('Vagas', '80');
}

describe('FluxoOrganizar', () => {
  it('o nome e a lista do que falta criam o evento com vagas, e quem organiza é a própria pessoa', async () => {
    const api = apiFalsa();
    const { onPainel } = await montar(api);
    await responder('Com Libras');
    await tocar('Pronto');
    expect(screen.getByRole('button', { name: 'Dia e hora, Domingo, 10 de janeiro de 2027, 19h30' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Criar evento' }));
    expect(api.criarOrganizacao).toHaveBeenCalledWith('Rita Lima');
    expect(api.criarEvento).toHaveBeenCalledWith('o9', { nome: 'Forró Pé de Serra', slug: 'forro-pe-de-serra-2027', inicio: '2027-01-10', fim: '2027-01-10', local: 'Praça, Fortaleza', tipo: 'show', termos: [], abre: '19:30' });
    expect(api.completar).toHaveBeenCalledWith('forro-pe-de-serra-2027', { recursosOferecidos: ['libras'] });
    expect(api.criarVagas).toHaveBeenCalledWith('forro-pe-de-serra-2027', 80);
    expect(onPainel).toHaveBeenCalledWith('forro-pe-de-serra-2027');
  });

  it('não passa sem a resposta, e diz o que falta', async () => {
    await montar(apiFalsa());
    await tocar('Criar');
    expect(screen.getByText(/Escreva o nome do evento/)).toBeOnTheScreen();
    expect(screen.getByText('Escolha que tipo de evento é.')).toBeOnTheScreen();
  });

  it('quem já organiza começa com a organização escolhida, e a falha deixa tentar de novo', async () => {
    const api = apiFalsa({
      organizacoes: jest.fn(async () => [{ id: 'o1', nome: 'Associação', papeis: ['dono'] }, { id: 'o2', nome: 'Outra', papeis: ['credenciamento'] }]),
      criarEvento: jest.fn().mockRejectedValueOnce(new Error('Sem internet.')).mockResolvedValue('forro'),
    });
    const { onPainel } = await montar(api);
    await responder();
    expect(screen.getByRole('radio', { name: 'Associação', checked: true })).toBeOnTheScreen();
    expect(screen.queryByRole('radio', { name: 'Outra' })).toBeNull();
    await tocar('Pronto');
    await fireEvent.press(screen.getByRole('button', { name: 'Criar evento' }));
    expect(await screen.findByText('Sem internet.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Criar evento' }));
    expect(onPainel).toHaveBeenCalledWith('forro');
    expect(api.criarOrganizacao).not.toHaveBeenCalled();
  });
});
