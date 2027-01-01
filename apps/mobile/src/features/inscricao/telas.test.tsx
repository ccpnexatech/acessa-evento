import type { ComponentProps } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { TelaBuscar } from './TelaBuscar';
import { TelaEvento } from './TelaEvento';
import { TelaEventos } from './TelaEventos';
import { PainelSemEvento } from './PainelSemEvento';
import { EVENTO, OUTRO, apiFalsa, semRede } from './fixtures';
import { cofreEmMemoria } from '../../shared/armazenamento/cofre';
import { participacaoFalsa, SEM_NADA } from '../../shared/participacao/fixtures';
import { CHAVE_VITRINE } from './sincronizacao';

const HOJE = '2026-06-20';

const lista = (parte: Partial<ComponentProps<typeof TelaEventos>> = {}) =>
  render(<ProvedorKit><TelaEventos api={apiFalsa().api} onAbrir={jest.fn()} onVerIngresso={jest.fn()} hoje={HOJE} {...parte} /></ProvedorKit>);

describe('TelaEventos', () => {
  it('sem internet, mostra a última lista salva e avisa (ADR 0048)', async () => {
    const cofre = cofreEmMemoria();
    await cofre.gravar(CHAVE_VITRINE, JSON.stringify({ eventos: [EVENTO, OUTRO], salvaEm: '2026-06-19T15:00:00Z' }));
    await lista({ cofre, api: apiFalsa(undefined, { eventos: jest.fn(async () => { throw semRede(); }) }).api });
    expect(await screen.findByText('Sem internet')).toBeTruthy();
    expect(screen.getByText(/Mostrando a lista salva em 19 (de )?jun às 12:00/)).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Outro evento/ })).toBeTruthy();
  });

  it('separa por dia, com a faixa de dias no alto', async () => {
    await lista();
    expect(await screen.findByLabelText('Quarta, 1º de julho, 1 evento')).toBeTruthy();
    expect(screen.getByLabelText('Segunda, 10 de agosto, 1 evento').props.accessibilityRole).toBe('list');
    await fireEvent.press(screen.getByRole('tab', { name: 'Segunda, 10 de agosto' }));
    expect(screen.getByRole('tab', { name: 'Segunda, 10 de agosto', selected: true })).toBeTruthy();
  });

  it('enquanto carrega, mostra o desenho da lista e diz que está carregando', async () => {
    await lista({ api: apiFalsa(undefined, { eventos: jest.fn(() => new Promise<never>(() => undefined)) }).api });
    expect(screen.getByRole('progressbar', { name: 'Carregando eventos' })).toBeTruthy();
  });

  it('o tema filtra a lista; sem nada no tema, oferece ver todos', async () => {
    await lista();
    await screen.findByRole('button', { name: /^COCAL 2026/ });
    await fireEvent.press(screen.getByRole('tab', { name: 'Cultura' }));
    expect(screen.queryByRole('button', { name: /^COCAL 2026/ })).toBeNull();
    await fireEvent.press(screen.getByRole('tab', { name: 'Esporte' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Ver todos' }));
    expect(screen.getByRole('button', { name: /^COCAL 2026/ })).toBeTruthy();
  });

  it('o cartão diz categoria, situação e acessibilidade', async () => {
    await lista();
    expect(await screen.findByRole('button', { name: /^COCAL 2026\. .*Congresso\. Inscrições abertas\. Acessibilidade: Libras, Legenda$/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Outro evento\. 10 de agosto de 2026\. Juazeiro do Norte\. Show$/ })).toBeTruthy();
  });

  it('tocar abre o resumo no cartão, e o botão leva à página do evento', async () => {
    const onAbrir = jest.fn();
    await lista({ onAbrir });
    const cartao = await screen.findByRole('button', { name: /^COCAL 2026/ });
    expect(cartao.props.accessibilityState).toMatchObject({ expanded: false });
    await fireEvent.press(cartao);
    expect(screen.getByText('Congresso de turismo.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ver evento' }));
    expect(onAbrir).toHaveBeenCalledWith('cocal-2026');
  });

  it('quem já tem ingresso vê "Você vai" e abre o ingresso', async () => {
    const onVerIngresso = jest.fn();
    await lista({ onVerIngresso, comIngresso: new Set(['cocal-2026']) });
    await fireEvent.press(await screen.findByRole('button', { name: /^COCAL 2026/ }));
    expect(screen.getByText('Você vai')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ver ingresso' }));
    expect(onVerIngresso).toHaveBeenCalledWith('cocal-2026');
  });

  it('no dobrável aberto, o evento aberto ao lado fica marcado na lista (ADR 0045)', async () => {
    await lista({ selecionado: 'cocal-2026' });
    expect(await screen.findByRole('button', { name: /^COCAL 2026/, selected: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Outro evento/, selected: false })).toBeTruthy();
  });

  it('erro de rede oferece tentar de novo', async () => {
    await lista({ api: apiFalsa(undefined, { eventos: jest.fn().mockRejectedValueOnce(new Error('Sem internet.')).mockResolvedValue([EVENTO]) }).api });
    await fireEvent.press(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('button', { name: /^COCAL 2026/ })).toBeTruthy();
  });
});

describe('TelaBuscar', () => {
  const buscar = (onAbrir = jest.fn()) => render(<ProvedorKit><TelaBuscar api={apiFalsa().api} hoje={HOJE} onAbrir={onAbrir} onVoltar={jest.fn()} /></ProvedorKit>);

  it('filtra pelo que precisa ter e por onde, e conta os achados', async () => {
    const onAbrir = jest.fn();
    await buscar(onAbrir);
    expect(await screen.findByText('2 eventos')).toBeTruthy();
    await fireEvent.press(screen.getByRole('togglebutton', { name: 'Libras' }));
    expect(screen.getByText('1 evento')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /^COCAL 2026/ }));
    expect(onAbrir).toHaveBeenCalledWith('cocal-2026');
  });

  it('sem nada, diz o que procurou e tira os filtros', async () => {
    await buscar();
    await screen.findByText('2 eventos');
    await fireEvent.changeText(screen.getByLabelText('Buscar eventos'), 'teatro');
    expect(screen.getByRole('header', { name: 'Nada com “teatro” por aqui ainda' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Tirar os filtros' }));
    expect(screen.getByText('2 eventos')).toBeTruthy();
  });
});

describe('PainelSemEvento', () => {
  it('diz o que fazer enquanto nenhum evento foi escolhido', async () => {
    await render(<ProvedorKit><PainelSemEvento /></ProvedorKit>);
    expect(screen.getByText('Escolha um evento')).toBeTruthy();
  });
});

describe('TelaEvento', () => {
  const props = { slug: 'cocal-2026', onVerIngresso: jest.fn(), onVoltar: jest.fn() };

  it('com capa, mostra a foto descrita; no dobrável aberto, o topo diz "Fechar o evento" (ADR 0045)', async () => {
    const api = apiFalsa(undefined, { evento: jest.fn(async () => ({ ...EVENTO, capaUrl: 'https://exemplo.org/c.jpg', capaDescricao: 'Auditório cheio' })) }).api;
    await render(<ProvedorKit><TelaEvento {...props} api={api} jaInscrito={false} onInscrever={jest.fn()} rotuloVoltar="Fechar o evento" /></ProvedorKit>);
    expect(await screen.findByRole('image', { name: 'Auditório cheio' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Fechar o evento' })).toBeTruthy();
  });

  it('compartilha o evento carregado; sem a porta, não mostra o botão (ADR 0047)', async () => {
    const onCompartilhar = jest.fn();
    await render(<ProvedorKit><TelaEvento {...props} api={apiFalsa().api} jaInscrito={false} onInscrever={jest.fn()} onCompartilhar={onCompartilhar} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('button', { name: 'Compartilhar o evento' }));
    expect(onCompartilhar).toHaveBeenCalledWith(expect.objectContaining({ slug: 'cocal-2026' }));
    await render(<ProvedorKit><TelaEvento {...props} api={apiFalsa().api} jaInscrito={false} onInscrever={jest.fn()} /></ProvedorKit>);
    await screen.findByRole('header', { name: 'COCAL 2026' });
    expect(screen.queryByRole('button', { name: 'Compartilhar o evento' })).toBeNull();
  });

  it('sem login, mostra datas, local, acessibilidade, programação e "Quero ir" com o preço', async () => {
    const onInscrever = jest.fn();
    await render(<ProvedorKit><TelaEvento {...props} api={apiFalsa().api} jaInscrito={false} onInscrever={onInscrever} /></ProvedorKit>);
    expect(await screen.findByRole('header', { name: 'COCAL 2026' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Centro de Eventos do Ceará' })).toBeTruthy();
    expect(screen.getByLabelText('Intérprete de Libras')).toBeTruthy();
    expect(screen.getByText('Não há audiodescrição nem entrada sem degraus.')).toBeTruthy();
    expect(screen.getByText('Abertura')).toBeTruthy();
    expect(screen.getByText('Associação de Turismo')).toBeTruthy();
    expect(screen.getByLabelText('Rita Lima, Coordenação geral')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /^Quero ir/ }));
    expect(onInscrever).toHaveBeenCalled();
  });

  it('quem já está inscrito vê o ingresso em vez de se inscrever de novo', async () => {
    await render(<ProvedorKit><TelaEvento {...props} api={apiFalsa().api} jaInscrito onInscrever={jest.fn()} /></ProvedorKit>);
    expect(await screen.findByRole('button', { name: 'Ver meu ingresso' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Quero ir/ })).toBeNull();
  });

  it('inscrições fechadas não oferecem o botão', async () => {
    const { api } = apiFalsa(undefined, { evento: jest.fn(async () => ({ ...EVENTO, inscricoesAbertas: false })) });
    await render(<ProvedorKit><TelaEvento {...props} api={api} jaInscrito={false} onInscrever={jest.fn()} /></ProvedorKit>);
    expect(await screen.findByText('As inscrições estão fechadas.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Quero ir/ })).toBeNull();
  });

  it('lotou: entra na lista de espera e vê o lugar nela (feature 12)', async () => {
    const { api } = apiFalsa(undefined, { evento: jest.fn(async () => ({ ...EVENTO, tipos: EVENTO.tipos.map((tipo) => ({ ...tipo, esgotado: true })) })) });
    const relacao = jest.fn().mockResolvedValueOnce(SEM_NADA).mockResolvedValue({ ...SEM_NADA, espera: { posicao: 3, chamadaAte: null } });
    const participacao = participacaoFalsa({ relacao });
    await render(<ProvedorKit><TelaEvento {...props} api={api} jaInscrito={false} onInscrever={jest.fn()} participacao={participacao} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('button', { name: 'Entrar na lista de espera' }));
    expect(await screen.findByText(/Tem 2 na sua frente/)).toBeTruthy();
    expect(participacao.esperar).toHaveBeenCalledWith('cocal-2026', true);
  });

  it('salvar muda na hora; quem não entrou é levado a entrar', async () => {
    const participacao = participacaoFalsa();
    await render(<ProvedorKit><TelaEvento {...props} api={apiFalsa().api} jaInscrito={false} onInscrever={jest.fn()} participacao={participacao} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('togglebutton', { name: 'Salvar' }));
    expect(screen.getByRole('togglebutton', { name: 'Salvar' }).props.accessibilityState).toEqual({ checked: true });
    expect(participacao.salvar).toHaveBeenCalledWith('cocal-2026', true);
    await screen.unmount();
    const onPedirEntrada = jest.fn();
    await render(<ProvedorKit><TelaEvento {...props} api={apiFalsa().api} jaInscrito={false} onInscrever={jest.fn()} participacao={null} onPedirEntrada={onPedirEntrada} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('togglebutton', { name: 'Salvar' }));
    expect(onPedirEntrada).toHaveBeenCalled();
  });

  it('evento adiado e cancelado dizem isso antes de tudo', async () => {
    const com = (parte: object) => apiFalsa(undefined, { evento: jest.fn(async () => ({ ...EVENTO, ...parte })) }).api;
    await render(<ProvedorKit><TelaEvento {...props} api={com({ situacao: 'adiado', inicioAnterior: '2026-06-01' })} jaInscrito={false} onInscrever={jest.fn()} /></ProvedorKit>);
    expect(await screen.findByText('Mudou de dia')).toBeTruthy();
    await screen.unmount();
    await render(<ProvedorKit><TelaEvento {...props} api={com({ situacao: 'cancelado', situacaoMotivo: 'Sem espaço' })} jaInscrito={false} onInscrever={jest.fn()} /></ProvedorKit>);
    expect(await screen.findByText('Motivo: Sem espaço')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Quero ir/ })).toBeNull();
  });
});
