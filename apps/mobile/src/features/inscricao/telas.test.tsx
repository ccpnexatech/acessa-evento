import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { TelaEvento } from './TelaEvento';
import { TelaEventos } from './TelaEventos';
import { PainelSemEvento } from './PainelSemEvento';
import { EVENTO, INGRESSO, OUTRO, apiFalsa, semRede } from './fixtures';
import { cofreEmMemoria } from '../../shared/armazenamento/cofre';
import { participacaoFalsa, SEM_NADA } from '../../shared/participacao/fixtures';
import { CHAVE_VITRINE } from './sincronizacao';

const HOJE = '2026-06-20';

describe('TelaEventos', () => {
  it('sem internet, mostra a última lista salva e avisa (ADR 0048)', async () => {
    const cofre = cofreEmMemoria();
    await cofre.gravar(CHAVE_VITRINE, JSON.stringify({ eventos: [EVENTO, OUTRO], salvaEm: '2026-06-19T15:00:00Z' }));
    const { api } = apiFalsa(undefined, { eventos: jest.fn(async () => { throw semRede(); }) });
    await render(<ProvedorKit><TelaEventos api={api} cofre={cofre} onAbrir={jest.fn()} hoje={HOJE} /></ProvedorKit>);
    expect(await screen.findByText('Sem internet')).toBeTruthy();
    expect(screen.getByText(/Mostrando a lista salva em 19 (de )?jun às 12:00/)).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Outro evento/ })).toBeTruthy();
  });

  it('separa a lista por mês, com o nome do mês e a contagem', async () => {
    await render(<ProvedorKit><TelaEventos api={apiFalsa().api} onAbrir={jest.fn()} hoje={HOJE} /></ProvedorKit>);
    expect(await screen.findByText('Mais eventos')).toBeTruthy();
    expect(screen.getByText('Agosto de 2026')).toBeTruthy();
    expect(screen.getByLabelText('Agosto de 2026, 1 evento').props.accessibilityRole).toBe('list');
  });

  it('mostra primeiro os eventos em que a pessoa já tem ingresso, e tocar abre o evento', async () => {
    const onAbrir = jest.fn();
    const seusEventos = [INGRESSO.evento, { ...INGRESSO.evento, slug: 'feira-2026', nome: 'Feira do Livro' }];
    await render(<ProvedorKit><TelaEventos api={apiFalsa().api} onAbrir={onAbrir} hoje={HOJE} seusEventos={seusEventos} /></ProvedorKit>);
    expect(await screen.findByText('Seus eventos (2)')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /^Feira do Livro\./ }));
    expect(onAbrir).toHaveBeenCalledWith('feira-2026');
  });

  it('enquanto carrega, mostra o desenho da lista e diz que está carregando', async () => {
    const { api } = apiFalsa(undefined, { eventos: jest.fn(() => new Promise<never>(() => undefined)) });
    await render(<ProvedorKit><TelaEventos api={api} onAbrir={jest.fn()} hoje={HOJE} /></ProvedorKit>);
    expect(screen.getByRole('progressbar', { name: 'Carregando eventos' })).toBeTruthy();
  });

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
    const nomes = screen.getAllByRole('button').map((botao) => String(botao.props.accessibilityLabel)).filter((rotulo) => /^(COCAL|Outro|Curso)/.test(rotulo)).map((rotulo) => rotulo.split('.')[0]);
    expect(nomes).toEqual(['COCAL 2026', 'Outro evento', 'Curso de Libras']);
    expect(screen.getByText('Mais eventos')).toBeTruthy();
  });

  it('quem organiza encontra o convite para montar o evento', async () => {
    const onOrganizar = jest.fn();
    await render(<ProvedorKit><TelaEventos api={apiFalsa().api} onAbrir={jest.fn()} onOrganizar={onOrganizar} hoje={HOJE} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('button', { name: 'Criar meu evento' }));
    expect(onOrganizar).toHaveBeenCalled();
  });

  it('abre o evento pelo cartão', async () => {
    const onAbrir = jest.fn();
    await render(<ProvedorKit><TelaEventos api={apiFalsa().api} onAbrir={onAbrir} hoje={HOJE} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('button', { name: /^COCAL 2026/ }));
    expect(onAbrir).toHaveBeenCalledWith('cocal-2026');
  });

  it('cartão com capa mostra a foto com a descrição; sem descrição, não mostra foto (ADR 0045)', async () => {
    const capa = { capaUrl: 'https://exemplo.org/forro.jpg', capaDescricao: 'Banda de forró no palco' };
    const eventos = jest.fn(async () => [{ ...EVENTO, ...capa }, { ...OUTRO, capaUrl: 'https://exemplo.org/sem.jpg', capaDescricao: null }]);
    await render(<ProvedorKit><TelaEventos api={apiFalsa(undefined, { eventos }).api} onAbrir={jest.fn()} hoje={HOJE} /></ProvedorKit>);
    expect(await screen.findByLabelText('Banda de forró no palco', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryAllByRole('image', { includeHiddenElements: true })).toHaveLength(1);
  });

  it('no dobrável aberto, o evento aberto ao lado fica marcado na lista (ADR 0045)', async () => {
    await render(<ProvedorKit><TelaEventos api={apiFalsa().api} onAbrir={jest.fn()} hoje={HOJE} selecionado="cocal-2026" /></ProvedorKit>);
    expect(await screen.findByRole('button', { name: /^COCAL 2026/, selected: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Outro evento/, selected: false })).toBeTruthy();
  });

  it('erro de rede oferece tentar de novo', async () => {
    const { api } = apiFalsa(undefined, { eventos: jest.fn().mockRejectedValueOnce(new Error('Sem internet.')).mockResolvedValue([EVENTO]) });
    await render(<ProvedorKit><TelaEventos api={api} onAbrir={jest.fn()} hoje={HOJE} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('button', { name: /^COCAL 2026/ })).toBeTruthy();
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
    expect(screen.getByText(/1 a 3 de julho de 2026/)).toBeTruthy();
    expect(screen.getByLabelText(/Acessibilidade: .*Libras/)).toBeTruthy();
    expect(screen.getByText('Abertura')).toBeTruthy();
    expect(screen.getByText('Congresso')).toBeTruthy();
    expect(screen.getByText('turismo · negócios')).toBeTruthy();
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
