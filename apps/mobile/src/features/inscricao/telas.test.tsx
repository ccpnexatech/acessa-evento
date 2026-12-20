import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { TelaEvento } from './TelaEvento';
import { TelaEventos } from './TelaEventos';
import { EVENTO, OUTRO, apiFalsa } from './fixtures';

const HOJE = '2026-06-20';

describe('TelaEventos', () => {
  it('filtra eventos com Libras', async () => {
    const { api } = apiFalsa();
    await render(<ProvedorKit><TelaEventos api={api} onAbrir={jest.fn()} hoje={HOJE} /></ProvedorKit>);
    expect(await screen.findByRole('button', { name: /^Outro evento/ })).toBeTruthy();
    await fireEvent.press(screen.getByRole('togglebutton', { name: 'Com Libras' }));
    expect(await screen.findByText('1 evento')).toBeTruthy();
    expect(screen.getByRole('button', { name: /^COCAL 2026/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Outro evento/ })).toBeNull();
    expect(api.eventos).toHaveBeenLastCalledWith({ recurso: 'libras' });
  });

  it('cartão diz categoria, situação e acessibilidade; o próximo com inscrição aberta fica em destaque', async () => {
    await render(<ProvedorKit><TelaEventos api={apiFalsa().api} onAbrir={jest.fn()} hoje={HOJE} /></ProvedorKit>);
    expect(await screen.findByText('Em destaque')).toBeTruthy();
    expect(screen.getByRole('button', { name: /^COCAL 2026\. .*Congresso\. Inscrições abertas\. Acessibilidade: Libras, Legenda$/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Outro evento\. 10 de agosto de 2026\. Juazeiro do Norte\. Show$/ })).toBeTruthy();
    expect(screen.getByText('2 eventos')).toBeTruthy();
  });

  it('busca por termo e categoria, e "Limpar filtros" volta para todos', async () => {
    const { api } = apiFalsa();
    await render(<ProvedorKit><TelaEventos api={api} onAbrir={jest.fn()} hoje={HOJE} /></ProvedorKit>);
    await fireEvent.changeText(await screen.findByLabelText('Buscar eventos'), 'forró');
    expect(await screen.findByText('1 evento')).toBeTruthy();
    expect(api.eventos).toHaveBeenLastCalledWith({ busca: 'forró' });
    await fireEvent.press(screen.getByRole('togglebutton', { name: 'Congressos' }));
    expect(await screen.findByText('Nenhum evento com esses filtros.')).toBeTruthy();
    expect(api.eventos).toHaveBeenLastCalledWith({ tipo: 'congresso', busca: 'forró' });
    const [limpar] = screen.getAllByRole('button', { name: 'Limpar filtros' });
    if (limpar) await fireEvent.press(limpar);
    expect(await screen.findByText('2 eventos')).toBeTruthy();
    expect(api.eventos).toHaveBeenLastCalledWith({});
  });

  it('com interesses das boas-vindas, mostra "Para você" antes dos outros', async () => {
    const { api } = apiFalsa(undefined, { eventos: jest.fn(async () => [EVENTO, OUTRO, { ...OUTRO, id: 'e3', slug: 'curso', nome: 'Curso de Libras', tipo: 'curso' as const }]) });
    await render(<ProvedorKit><TelaEventos api={api} onAbrir={jest.fn()} interesses={{ recursos: [], tipos: ['show'] }} hoje={HOJE} /></ProvedorKit>);
    expect(await screen.findByText('Para você')).toBeTruthy();
    const nomes = screen.getAllByRole('button').map((b) => String(b.props.accessibilityLabel)).filter((n) => /^(COCAL|Outro|Curso)/.test(n)).map((n) => n.split('.')[0]);
    expect(nomes).toEqual(['COCAL 2026', 'Outro evento', 'Curso de Libras']);
    expect(screen.getByText('Mais eventos')).toBeTruthy();
  });

  it('quem organiza encontra o convite para montar o evento', async () => {
    const onOrganizar = jest.fn();
    await render(<ProvedorKit><TelaEventos api={apiFalsa().api} onAbrir={jest.fn()} onOrganizar={onOrganizar} hoje={HOJE} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('button', { name: 'Montar meu evento' }));
    expect(onOrganizar).toHaveBeenCalled();
  });

  it('abre o evento pelo cartão', async () => {
    const onAbrir = jest.fn();
    await render(<ProvedorKit><TelaEventos api={apiFalsa().api} onAbrir={onAbrir} hoje={HOJE} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('button', { name: /^COCAL 2026/ }));
    expect(onAbrir).toHaveBeenCalledWith('cocal-2026');
  });

  it('erro de rede oferece tentar de novo', async () => {
    const { api } = apiFalsa(undefined, { eventos: jest.fn().mockRejectedValueOnce(new Error('Sem internet.')).mockResolvedValue([EVENTO]) });
    await render(<ProvedorKit><TelaEventos api={api} onAbrir={jest.fn()} hoje={HOJE} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('button', { name: /^COCAL 2026/ })).toBeTruthy();
  });
});

describe('TelaEvento', () => {
  const props = { slug: 'cocal-2026', onVerIngresso: jest.fn(), onVoltar: jest.fn() };

  it('sem login, mostra datas, local, acessibilidade, programação e "Inscrever-se"', async () => {
    const onInscrever = jest.fn();
    await render(<ProvedorKit><TelaEvento {...props} api={apiFalsa().api} jaInscrito={false} onInscrever={onInscrever} /></ProvedorKit>);
    expect(await screen.findByRole('header', { name: 'COCAL 2026' })).toBeTruthy();
    expect(screen.getByText(/1 a 3 de julho de 2026/)).toBeTruthy();
    expect(screen.getByLabelText(/Acessibilidade: .*Libras/)).toBeTruthy();
    expect(screen.getByText('Abertura')).toBeTruthy();
    expect(screen.getByText('Congresso')).toBeTruthy();
    expect(screen.getByText('turismo · negócios')).toBeTruthy();
    expect(screen.getByText('Associação de Turismo')).toBeTruthy();
    expect(screen.getByLabelText('Rita Lima, Coordenação geral')).toBeTruthy();
    expect(screen.getByText(/a partir de R\$\s450,00/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Inscrever-se' }));
    expect(onInscrever).toHaveBeenCalled();
  });

  it('quem já está inscrito vê o ingresso em vez de se inscrever de novo', async () => {
    await render(<ProvedorKit><TelaEvento {...props} api={apiFalsa().api} jaInscrito onInscrever={jest.fn()} /></ProvedorKit>);
    expect(await screen.findByRole('button', { name: 'Ver meu ingresso' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Inscrever-se' })).toBeNull();
  });

  it('inscrições fechadas não oferecem o botão', async () => {
    const { api } = apiFalsa(undefined, { evento: jest.fn(async () => ({ ...EVENTO, inscricoesAbertas: false })) });
    await render(<ProvedorKit><TelaEvento {...props} api={api} jaInscrito={false} onInscrever={jest.fn()} /></ProvedorKit>);
    expect(await screen.findByText('As inscrições estão fechadas.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Inscrever-se' })).toBeNull();
  });
});
