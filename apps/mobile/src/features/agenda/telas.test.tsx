/** Cenários de 03-agenda-offline.feature na interface, buscando por papel e nome. */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { ErroApi } from '../../shared/api/cliente';
import type { Requisitor } from '../../shared/api/cliente';
import { cofreEmMemoria } from '../../shared/armazenamento/cofre';
import { ProvedorAgenda } from './ProvedorAgenda';
import { TelaAgenda } from './TelaAgenda';
import { TelaDetalhe } from './TelaDetalhe';
import { PainelAgora } from './PainelAgora';
import { PainelSemAtividade } from './PainelSemAtividade';
import type { Agenda } from './modelo';

const agenda: Agenda = {
  versao: 'v1',
  evento: { id: 'e', slug: 'cocal-2026', nome: 'COCAL 2026', inicio: '2026-07-01', fim: '2026-07-03', local: 'Fortaleza', fuso: 'America/Fortaleza' },
  atividades: [
    { id: 'a1', titulo: 'Abertura', resumo: 'Boas-vindas.', inicio: '2026-07-01T12:00:00Z', fim: '2026-07-01T13:00:00Z', recursos: ['libras', 'legenda'], sala: { nome: 'Auditório', local: 'Térreo', acessibilidade: 'Rampa na entrada' }, palestrantes: [{ nome: 'Ana Lima', cargo: 'Curadora' }] },
    { id: 'a2', titulo: 'Design inclusivo', resumo: null, inicio: '2026-07-01T14:00:00Z', fim: '2026-07-01T15:00:00Z', recursos: ['audiodescricao'], sala: null, palestrantes: [] },
    { id: 'a3', titulo: 'Encerramento', resumo: null, inicio: '2026-07-02T19:00:00Z', fim: '2026-07-02T20:00:00Z', recursos: [], sala: null, palestrantes: [] },
  ],
};
const EVENTO_DA_VEZ = { evento: { nome: 'COCAL 2026', quando: 'De 1 a 3 de julho' }, onVoltar: jest.fn() };
const agora = () => new Date('2026-07-01T12:30:00Z');

function rede(online = true) {
  const chamadas: string[] = [];
  const favs = new Set<string>();
  const requisitar = (async (metodo: string, caminho: string) => {
    chamadas.push(`${metodo} ${caminho}`);
    if (!online) throw new ErroApi(0, 'sem_conexao', 'sem rede');
    if (caminho.endsWith('/agenda')) return { status: 200, dados: agenda, etag: null };
    if (caminho.endsWith('/favoritos')) return { status: 200, dados: { atividades: [...favs] }, etag: null };
    const id = caminho.split('/').pop() ?? '';
    if (metodo === 'PUT') favs.add(id); else favs.delete(id);
    return { status: 204, dados: undefined, etag: null };
  }) as Requisitor;
  return { requisitar, chamadas };
}

async function montar(filho: React.ReactNode, servidor = rede(), cofre = cofreEmMemoria()) {
  await render(
    <ProvedorKit>
      <ProvedorAgenda slug="cocal-2026" requisitar={servidor.requisitar} cofre={cofre}>{filho}</ProvedorAgenda>
    </ProvedorKit>,
  );
  return { servidor, cofre };
}

describe('TelaAgenda', () => {
  it('mostra o dia do evento com o que corre agora e o que vem depois', async () => {
    await montar(<TelaAgenda {...EVENTO_DA_VEZ} onAbrir={jest.fn()} agora={agora} />);
    expect(await screen.findByRole('header', { name: 'Agora, até 10h' })).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Das 11h às 12h' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /1 de julho/i, selected: true })).toBeTruthy();
  });

  it('a aba Pessoas lista quem fala e abre a atividade', async () => {
    const onAbrir = jest.fn();
    await montar(<TelaAgenda {...EVENTO_DA_VEZ} onAbrir={onAbrir} agora={agora} />);
    await fireEvent.press(await screen.findByRole('tab', { name: 'Pessoas' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Ana Lima, Curadora, Abertura' }));
    expect(onAbrir).toHaveBeenCalledWith('a1');
  });

  it('troca de dia pelas abas', async () => {
    await montar(<TelaAgenda {...EVENTO_DA_VEZ} onAbrir={jest.fn()} agora={agora} />);
    await fireEvent.press(await screen.findByRole('tab', { name: /2 de julho/i }));
    expect(screen.getByRole('button', { name: /Encerramento/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Abertura/ })).toBeNull();
  });

  it('filtra por recurso de acessibilidade e permite limpar', async () => {
    await montar(<TelaAgenda {...EVENTO_DA_VEZ} onAbrir={jest.fn()} agora={agora} />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Buscar na programação' }));
    await fireEvent.press(screen.getByRole('togglebutton', { name: 'Audiodescrição' }));
    expect(screen.getByRole('button', { name: /Design inclusivo/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Abertura/ })).toBeNull();
    await fireEvent.press(screen.getByRole('togglebutton', { name: /Libras/ }));
    expect(screen.getByRole('header', { name: 'Nenhuma atividade encontrada' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ver todas' }));
    expect(screen.getByRole('button', { name: /Abertura/ })).toBeTruthy();
  });

  it('favoritar marca o botão e envia ao servidor', async () => {
    const { servidor } = await montar(<TelaAgenda {...EVENTO_DA_VEZ} onAbrir={jest.fn()} agora={agora} />);
    await fireEvent.press(await screen.findByRole('togglebutton', { name: 'Pôr Abertura na minha agenda' }));
    await waitFor(() => expect(screen.getByRole('togglebutton', { name: 'Pôr Abertura na minha agenda' }).props.accessibilityState).toEqual({ checked: true }));
    expect(servidor.chamadas).toContain('PUT /favoritos/a1');
  });

  it('abre o detalhe pelo cartão', async () => {
    const onAbrir = jest.fn();
    await montar(<TelaAgenda {...EVENTO_DA_VEZ} onAbrir={onAbrir} agora={agora} />);
    await fireEvent.press(await screen.findByRole('button', { name: /Design inclusivo/ }));
    expect(onAbrir).toHaveBeenCalledWith('a2');
  });

  it('sem internet, abre a agenda salva e avisa', async () => {
    const cofre = cofreEmMemoria();
    await cofre.gravar('agenda-cocal-2026', JSON.stringify({ agenda, salvaEm: 'ontem' }));
    await montar(<TelaAgenda {...EVENTO_DA_VEZ} onAbrir={jest.fn()} agora={agora} />, rede(false), cofre);
    expect(await screen.findByText('Sem internet. Você está vendo a última agenda salva.')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Abertura/ })).toBeTruthy();
  });

  it('sem internet e sem nada salvo, explica e oferece tentar de novo', async () => {
    await montar(<TelaAgenda {...EVENTO_DA_VEZ} onAbrir={jest.fn()} agora={agora} />, rede(false));
    expect(await screen.findByRole('header', { name: 'Agenda indisponível' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
  });
});

describe('PainelAgora', () => {
  it('diz a sala, a atividade e até quando vai, e leva à programação', async () => {
    const onVerMais = jest.fn();
    await montar(<PainelAgora onVerMais={onVerMais} agora={agora} />);
    expect(await screen.findByRole('header', { name: 'Abertura' })).toBeTruthy();
    expect(screen.getByText('até 10h')).toBeTruthy();
    expect(screen.getByText('Libras e legenda')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ver o que mais tem' }));
    expect(onVerMais).toHaveBeenCalled();
  });

  it('sem nada no dia, diz isso', async () => {
    await montar(<PainelAgora onVerMais={jest.fn()} agora={() => new Date('2026-08-01T12:00:00Z')} />);
    expect(await screen.findByRole('header', { name: 'Nada acontecendo agora' })).toBeTruthy();
  });
});

describe('TelaDetalhe', () => {
  it('mostra local, acessibilidade e quem fala', async () => {
    await montar(<TelaDetalhe atividadeId="a1" onVoltar={jest.fn()} />);
    expect(await screen.findByRole('header', { name: 'Abertura' })).toBeTruthy();
    expect(screen.getByText('Rampa na entrada')).toBeTruthy();
    expect(screen.getByLabelText('Recursos: Libras, Legenda')).toBeTruthy();
    expect(screen.getByText(/Ana Lima/)).toBeTruthy();
  });

  it('atividade que saiu da agenda oferece voltar', async () => {
    const onVoltar = jest.fn();
    await montar(<TelaDetalhe atividadeId="xx" onVoltar={onVoltar} />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Voltar para a agenda' }));
    expect(onVoltar).toHaveBeenCalled();
  });
});

describe('Agenda no dobrável aberto (ADR 0047)', () => {
  it('marca a sessão aberta ao lado, e o detalhe diz "Fechar a palestra"', async () => {
    await montar(<TelaAgenda {...EVENTO_DA_VEZ} onAbrir={jest.fn()} agora={agora} selecionada="a1" />);
    expect(await screen.findByRole('button', { name: /^Abertura\./, selected: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Design inclusivo\./, selected: false })).toBeTruthy();
    const onVoltar = jest.fn();
    await montar(<TelaDetalhe atividadeId="a1" rotuloVoltar="Fechar a palestra" onVoltar={onVoltar} />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Fechar a palestra' }));
    expect(onVoltar).toHaveBeenCalled();
  });

  it('antes de escolher, a coluna da direita diz o que fazer', async () => {
    await render(<ProvedorKit><PainelSemAtividade /></ProvedorKit>);
    expect(screen.getByText('Escolha uma palestra')).toBeTruthy();
  });

  it('puxar a agenda para baixo busca de novo', async () => {
    const { servidor } = await montar(<TelaAgenda {...EVENTO_DA_VEZ} onAbrir={jest.fn()} agora={agora} />);
    await screen.findByRole('header', { name: 'Agora, até 10h' });
    const antes = servidor.chamadas.filter((chamada) => chamada.endsWith('/agenda')).length;
    const controle = screen.getByTestId('tela-rolagem').props.refreshControl as { props: { onRefresh: () => void } };
    await act(async () => controle.props.onRefresh());
    await waitFor(() => expect(servidor.chamadas.filter((chamada) => chamada.endsWith('/agenda')).length).toBe(antes + 1));
  });
});
