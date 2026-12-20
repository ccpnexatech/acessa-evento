import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import type { ApiMontar } from './api';
import { FluxoOrganizar } from './FluxoOrganizar';

const HOJE = '2026-12-20';

function apiFalsa(parcial: Partial<ApiMontar> = {}): ApiMontar {
  return {
    organizacoes: jest.fn(async () => []),
    criarOrganizacao: jest.fn(async () => 'o9'),
    criarEvento: jest.fn(async (_organizacaoId, novoEvento) => novoEvento.slug),
    completar: jest.fn(async () => undefined),
    ...parcial,
  };
}

const montar = async (api: ApiMontar) => {
  const onPainel = jest.fn();
  await render(<ProvedorKit><FluxoOrganizar api={api} onPainel={onPainel} onSair={jest.fn()} hoje={HOJE} /></ProvedorKit>);
  return { onPainel };
};

describe('FluxoOrganizar', () => {
  it('cria organização nova, evento em rascunho e grava a acessibilidade', async () => {
    const api = apiFalsa();
    const { onPainel } = await montar(api);

    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    expect(screen.getByText(/Escreva o nome da organização/)).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Nome da organização'), 'Coletivo Pé no Chão');
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));

    expect(screen.getByRole('header', { name: 'O evento' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    expect(screen.getByText('Escolha uma categoria.')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Nome do evento'), 'Forró Pé de Serra');
    await fireEvent.press(screen.getByRole('togglebutton', { name: 'Show' }));
    await fireEvent.changeText(screen.getByLabelText('Primeiro dia'), '10012027');
    await fireEvent.changeText(screen.getByLabelText('Último dia'), '11012027');
    await fireEvent.changeText(screen.getByLabelText('Cidade ou local'), 'Fortaleza');
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));

    await fireEvent.press(screen.getByRole('togglebutton', { name: 'Com Libras' }));
    await fireEvent.changeText(screen.getByLabelText('Termos-chave'), 'forró, xote');
    await fireEvent.press(screen.getByRole('button', { name: 'Criar evento' }));

    expect(await screen.findByRole('header', { name: 'Evento criado' })).toBeOnTheScreen();
    expect(api.criarOrganizacao).toHaveBeenCalledWith('Coletivo Pé no Chão');
    expect(api.criarEvento).toHaveBeenCalledWith('o9', {
      nome: 'Forró Pé de Serra', slug: 'forro-pe-de-serra-2027', inicio: '2027-01-10', fim: '2027-01-11', local: 'Fortaleza', tipo: 'show', termos: ['forró', 'xote'],
    });
    expect(api.completar).toHaveBeenCalledWith('forro-pe-de-serra-2027', { recursosOferecidos: ['libras'] });
    await fireEvent.press(screen.getByRole('button', { name: 'Abrir o painel do evento' }));
    expect(onPainel).toHaveBeenCalledWith('forro-pe-de-serra-2027');
  });

  it('foto da capa só segue com descrição, e vai junto com a acessibilidade (ADR 0045)', async () => {
    const api = apiFalsa({ organizacoes: jest.fn(async () => [{ id: 'o1', nome: 'Associação', papeis: ['dono'] }]) });
    await montar(api);
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    await fireEvent.changeText(screen.getByLabelText('Nome do evento'), 'Sarau de Cordel');
    await fireEvent.press(screen.getByRole('togglebutton', { name: 'Cultura' }));
    await fireEvent.changeText(screen.getByLabelText('Primeiro dia'), '10012027');
    await fireEvent.changeText(screen.getByLabelText('Último dia'), '10012027');
    await fireEvent.changeText(screen.getByLabelText('Cidade ou local'), 'Juazeiro do Norte');
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));

    await fireEvent.changeText(screen.getByLabelText('Endereço da foto'), 'https://exemplo.org/sarau.jpg');
    await fireEvent.press(screen.getByRole('button', { name: 'Criar evento' }));
    expect(screen.getByText(/Quem não enxerga ouve esse texto/)).toBeOnTheScreen();
    expect(api.criarEvento).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText('O que a foto mostra'), 'Poeta lendo cordel no palco');
    expect(screen.getByRole('image', { name: 'Poeta lendo cordel no palco' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Criar evento' }));
    expect(await screen.findByRole('header', { name: 'Evento criado' })).toBeOnTheScreen();
    expect(api.completar).toHaveBeenCalledWith(expect.any(String), {
      recursosOferecidos: [], capaUrl: 'https://exemplo.org/sarau.jpg', capaDescricao: 'Poeta lendo cordel no palco',
    });
  });

  it('quem já é dono de uma organização começa com ela escolhida', async () => {
    const api = apiFalsa({ organizacoes: jest.fn(async () => [{ id: 'o1', nome: 'Associação', papeis: ['dono'] }, { id: 'o2', nome: 'Outra', papeis: ['credenciamento'] }]) });
    await montar(api);
    expect(await screen.findByRole('radio', { name: 'Associação', checked: true })).toBeOnTheScreen();
    expect(screen.queryByRole('radio', { name: 'Outra' })).toBeNull();
    expect(screen.queryByLabelText('Nome da organização')).toBeNull();
  });

  it('se a API recusar, mostra o motivo e deixa tentar de novo', async () => {
    const api = apiFalsa({
      organizacoes: jest.fn(async () => [{ id: 'o1', nome: 'Associação', papeis: ['dono'] }]),
      criarEvento: jest.fn().mockRejectedValueOnce(new Error('Sem internet.')).mockResolvedValue('festa-2027'),
    });
    await montar(api);
    await screen.findByRole('radio', { name: 'Associação', checked: true });
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    await fireEvent.changeText(screen.getByLabelText('Nome do evento'), 'Festa');
    await fireEvent.press(screen.getByRole('togglebutton', { name: 'Festival' }));
    await fireEvent.changeText(screen.getByLabelText('Primeiro dia'), '10/01/2027');
    await fireEvent.changeText(screen.getByLabelText('Último dia'), '10/01/2027');
    await fireEvent.changeText(screen.getByLabelText('Cidade ou local'), 'Crato');
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Criar evento' }));
    expect(await screen.findByText('Sem internet.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Criar evento' }));
    expect(await screen.findByRole('header', { name: 'Evento criado' })).toBeOnTheScreen();
    expect(api.completar).not.toHaveBeenCalled();
  });
});
