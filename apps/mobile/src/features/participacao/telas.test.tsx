/** Cenários de 12-participar-do-evento.feature na interface. */
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { participacaoFalsa, SEM_NADA } from '../../shared/participacao/fixtures';
import { TelaAvisos } from './TelaAvisos';
import { TelaDenunciar } from './TelaDenunciar';
import { TelaDesistir } from './TelaDesistir';
import { TelaOpiniao } from './TelaOpiniao';
import { TelaSalvos } from './TelaSalvos';

const EVENTO = { slug: 'sarau', nome: 'Sarau', inicio: '2027-01-24', fim: '2027-01-24', local: 'Praça', arte: 'cordel' };
const nada = jest.fn();
const tocar = (nome: string | RegExp) => fireEvent.press(screen.getByRole('button', { name: nome }));

describe('participar do evento', () => {
  it('avisos: diz o que é novo, marca como lido e abre o evento', async () => {
    const aviso = { id: 'a1', titulo: 'Mudou de dia', corpo: 'Agora é 31/01.', urgente: true, publicadoEm: '2027-01-02T12:00:00Z', lido: false, evento: { slug: 'sarau', nome: 'Sarau' } };
    const api = participacaoFalsa({ avisos: jest.fn(async () => [aviso]) });
    const onAbrir = jest.fn();
    await render(<ProvedorKit><TelaAvisos onEscolher={jest.fn()} api={api} onAbrir={onAbrir} onVoltar={nada} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('button', { name: /^Novo\. Mudou de dia\. Agora é 31\/01\./ }));
    expect(onAbrir).toHaveBeenCalledWith('sarau');
    expect(api.marcarLidos).toHaveBeenCalledWith(['a1']);
  });

  it('não posso ir: explica, devolve e agradece', async () => {
    const ingresso = { id: 'i1', desistirAte: '2027-01-24', valorCentavos: 0, certificado: false };
    const api = participacaoFalsa({ relacao: jest.fn(async () => ({ ...SEM_NADA, ingresso })) });
    const onDesistiu = jest.fn();
    await render(<ProvedorKit><TelaDesistir evento={EVENTO} api={api} onDesistiu={onDesistiu} onVoltar={nada} onVerEventos={nada} /></ProvedorKit>);
    expect(await screen.findByText(/a vaga passa para a próxima pessoa/)).toBeTruthy();
    await tocar('Devolver o ingresso');
    expect(await screen.findByText('A sua vaga em Sarau ficou livre para outra pessoa.')).toBeTruthy();
    expect(api.desistir).toHaveBeenCalledWith('i1');
    expect(onDesistiu).toHaveBeenCalled();
  });

  it('ingresso já usado não se devolve', async () => {
    const api = participacaoFalsa({ relacao: jest.fn(async () => ({ ...SEM_NADA, ingresso: { id: 'i1', desistirAte: null, valorCentavos: 0, certificado: false } })) });
    await render(<ProvedorKit><TelaDesistir evento={EVENTO} api={api} onDesistiu={nada} onVoltar={nada} onVerEventos={nada} /></ProvedorKit>);
    expect(await screen.findByText(/já foi usado/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Devolver o ingresso' })).toBeNull();
  });

  it('denúncia pede o motivo antes de enviar', async () => {
    const api = participacaoFalsa();
    await render(<ProvedorKit><TelaDenunciar slug="sarau" api={api} onVoltar={nada} /></ProvedorKit>);
    await tocar('Mandar a denúncia');
    expect(screen.getByText('Escolha o que está errado.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: 'O evento não existe' }));
    await tocar('Mandar a denúncia');
    expect(await screen.findByText('Obrigado por contar')).toBeTruthy();
    expect(api.denunciar).toHaveBeenCalledWith('sarau', 'nao_existe', '');
  });

  it('opinião: escolhe em palavras e envia', async () => {
    const api = participacaoFalsa();
    await render(<ProvedorKit><TelaOpiniao slug="sarau" api={api} onVoltar={nada} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('radio', { name: 'Muito bom' }));
    await tocar('Enviar');
    expect(await screen.findByRole('header', { name: 'Obrigado' })).toBeTruthy();
    expect(api.opinar).toHaveBeenCalledWith('sarau', 5, '');
  });

  it('salvos: abre o evento; sem nenhum, leva à lista', async () => {
    const onAbrir = jest.fn();
    const onTirar = jest.fn(async () => undefined);
    const comUm = async () => [EVENTO];
    await render(<ProvedorKit><TelaSalvos hoje="2027-01-20" onTirar={onTirar} carregarSalvos={comUm} onAbrir={onAbrir} onVerEventos={nada} onVoltar={nada} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('button', { name: /^Sarau, 24 de janeiro/ }));
    expect(onAbrir).toHaveBeenCalledWith('sarau');
    expect(screen.getByText('Faltam quatro dias')).toBeTruthy();
    await tocar('Tirar Sarau dos salvos');
    expect(onTirar).toHaveBeenCalledWith('sarau');
    expect(screen.queryByRole('button', { name: /^Sarau, 24/ })).toBeNull();
    await screen.unmount();
    const semNenhum = async () => [];
    await render(<ProvedorKit><TelaSalvos onTirar={nada} carregarSalvos={semNenhum} onAbrir={nada} onVerEventos={onAbrir} onVoltar={nada} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('button', { name: 'Ver eventos' }));
    expect(onAbrir).toHaveBeenCalledTimes(2);
  });
});
