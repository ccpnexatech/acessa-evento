/** Cenários de 13-conduzir-o-evento.feature na interface. */
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { conducaoFalsa, PESSOA, RODA } from './fixtures';
import type { ApiConducao } from './api';
import { TelaDaConducao } from './TelaDaConducao';
import { TelaMeusEventos } from './TelaMeusEventos';
import { TelaPainel } from './TelaPainel';

const HOJE = '2027-01-10';
const nada = jest.fn();
const tocar = (nome: string | RegExp) => fireEvent.press(screen.getByRole('button', { name: nome }));

async function abrirTela(tela: string, api: ApiConducao = conducaoFalsa(), evento = RODA) {
  const onVoltar = jest.fn();
  const onMudou = jest.fn();
  await render(<ProvedorKit><TelaDaConducao tela={tela} evento={evento} api={api} onMudou={onMudou} onIr={nada} onCompartilhar={nada} onVoltar={onVoltar} /></ProvedorKit>);
  return { api, onVoltar, onMudou };
}
const painel = (api: ApiConducao, evento = RODA, onIr = jest.fn()) =>
  render(<ProvedorKit><TelaPainel evento={evento} api={api} hoje={HOJE} onMudou={nada} onIr={onIr} onVerPagina={nada} onChegouODia={nada} onFoto={nada} onVoltar={nada} /></ProvedorKit>);

describe('conduzir o evento', () => {
  it('meus eventos: abre na aba que tem evento e diz quantas pessoas vão', async () => {
    const onAbrir = jest.fn();
    await render(<ProvedorKit><TelaMeusEventos api={conducaoFalsa()} hoje={HOJE} onAbrir={onAbrir} onCriar={nada} onVoltar={nada} /></ProvedorKit>);
    await fireEvent.press(await screen.findByRole('button', { name: /^Roda de Libras.*Rascunho.*Ninguém confirmou ainda\. Cabem mais 80$/ }));
    expect(onAbrir).toHaveBeenCalledWith('roda-de-libras');
    expect(screen.getByRole('tab', { name: 'Rascunhos', selected: true })).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Abertos' }));
    expect(screen.getByText('Nada aqui')).toBeTruthy();
  });

  it('abrir inscrições; na conferência, explica o que vai acontecer', async () => {
    const api = conducaoFalsa();
    await painel(api);
    await tocar('Abrir inscrições');
    expect(await screen.findByText('As inscrições estão abertas')).toBeTruthy();
    await screen.unmount();
    await painel(api, { ...RODA, emConferencia: true });
    expect(screen.getByRole('header', { name: 'Roda de Libras está quase abrindo' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Abrir inscrições' })).toBeNull();
  });

  it('sem vagas, o próximo passo é dizer quantas pessoas cabem', async () => {
    const onIr = jest.fn();
    await painel(conducaoFalsa(), { ...RODA, vagas: 0 }, onIr);
    await tocar('Dizer quantas pessoas cabem');
    expect(onIr).toHaveBeenCalledWith('vagas');
  });

  it('quem vai: manda o ingresso de novo e devolve com confirmação', async () => {
    const { api } = await abrirTela('pessoas');
    await fireEvent.press(await screen.findByRole('button', { name: 'Bia Teste, Entrada' }));
    await tocar('Mandar o ingresso de novo');
    expect(await screen.findByText('E-mail enviado')).toBeTruthy();
    expect(api.reenviar).toHaveBeenCalledWith('roda-de-libras', PESSOA.id);
    await tocar('Devolver o ingresso');
    await tocar('Devolver');
    await waitFor(() => expect(api.devolver).toHaveBeenCalledWith(PESSOA.id));
  });

  it('números: a plateia, a semana, e grupo pequeno sem quantidade', async () => {
    await abrirTela('numeros', conducaoFalsa(), { ...RODA, publicado: true, confirmados: 40 });
    expect(screen.getByLabelText('40 pessoas vão. Cabem mais 40')).toBeTruthy();
    expect(await screen.findByText('menos de 5')).toBeTruthy();
    expect(screen.getByText('Adorei')).toBeTruthy();
  });

  it('mudar o dia pede dia e motivo, confirma e diz que avisou', async () => {
    const { api, onMudou } = await abrirTela('mudar');
    await tocar('Adiar o evento');
    expect(screen.getByText(/Escreva o novo dia/)).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Novo dia'), '27032027');
    await fireEvent.changeText(screen.getByLabelText('Motivo'), 'Chuva');
    await tocar('Adiar o evento');
    const [confirmar] = screen.getAllByRole('button', { name: 'Adiar o evento' });
    if (confirmar) await fireEvent.press(confirmar);
    expect(await screen.findByText('Todo mundo foi avisado')).toBeTruthy();
    expect(api.adiar).toHaveBeenCalledWith('roda-de-libras', { inicio: '2027-03-27', fim: '2027-03-28', motivo: 'Chuva' });
    expect(onMudou).toHaveBeenCalled();
  });

  it('adiar sugere dias; cancelar não', async () => {
    await abrirTela('mudar');
    expect(screen.getByText('Para quando?')).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: 'Cancelar' }));
    expect(screen.queryByText('Para quando?')).toBeNull();
  });

  it('avisar: a situação começa o texto, mostra como chega e manda', async () => {
    const { api } = await abrirTela('avisos', conducaoFalsa(), { ...RODA, confirmados: 40 });
    await fireEvent.press(screen.getByRole('radio', { name: 'Vai atrasar' }));
    await tocar('Avisar 40 pessoas');
    expect(screen.getByText(/Escreva o que mudou/)).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Recado'), 'Começa às 10h30.');
    await tocar('Avisar 40 pessoas');
    expect(await screen.findByRole('header', { name: 'Aviso enviado' })).toBeTruthy();
    expect(api.criarItem).toHaveBeenCalledWith('roda-de-libras', 'avisos', { titulo: 'Vai atrasar um pouco', corpo: 'Começa às 10h30.', urgente: true });
  });

  it('hora e portão: aceita "9h" e recusa o que não é hora', async () => {
    const { api } = await abrirTela('quando');
    await fireEvent.changeText(screen.getByLabelText('Abre às'), 'cedo');
    await tocar('Salvar');
    expect(screen.getByText('Escreva a hora, como 9h ou 9h30.')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Abre às'), '9h');
    await tocar('Salvar');
    await waitFor(() => expect(api.alterar).toHaveBeenCalledWith('roda-de-libras', expect.objectContaining({ abre: '09:00' })));
  });

  it('peça de lista: explica, cria e volta para a lista', async () => {
    const { api } = await abrirTela('percursos');
    expect(screen.getByText('Como funciona')).toBeTruthy();
    await tocar('Novo percurso');
    await fireEvent.changeText(screen.getByLabelText('Nome'), '5 km');
    await fireEvent.changeText(screen.getByLabelText('Onde é a largada'), 'Praça');
    await fireEvent.press(screen.getByRole('radio', { name: 'Plano' }));
    await tocar('Salvar');
    await waitFor(() => expect(api.criarItem).toHaveBeenCalledWith('roda-de-libras', 'percursos', { nome: '5 km', largada: 'Praça', caminho: 'plano' }));
    expect(await screen.findByRole('header', { name: 'Percursos' })).toBeTruthy();
  });

  it('apagar um item pede confirmação', async () => {
    const { api } = await abrirTela('salas', conducaoFalsa({ itens: jest.fn(async () => [{ id: 's1', nome: 'Auditório', local: 'Térreo' }]) }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Auditório' }));
    await tocar('Apagar');
    const botoes = screen.getAllByRole('button', { name: 'Apagar' });
    const confirmar = botoes.at(-1);
    if (confirmar) await fireEvent.press(confirmar);
    await waitFor(() => expect(api.apagarItem).toHaveBeenCalledWith('roda-de-libras', 'salas', 's1'));
  });

  it('ajuste do evento: idade vazia apaga o que havia', async () => {
    const { api, onVoltar } = await abrirTela('idade', conducaoFalsa(), { ...RODA, idadeMinima: 16 });
    await fireEvent.changeText(screen.getByLabelText('Idade mínima'), '');
    await tocar('Salvar');
    await waitFor(() => expect(onVoltar).toHaveBeenCalled());
    expect(api.alterar).toHaveBeenCalledWith('roda-de-libras', { idadeMinima: null, menorComResponsavel: false });
  });

  it('arte: cada desenho é uma opção com nome', async () => {
    const { api } = await abrirTela('arte');
    await fireEvent.press(screen.getByRole('radio', { name: 'Cordel' }));
    await tocar('Salvar');
    await waitFor(() => expect(api.alterar).toHaveBeenCalledWith('roda-de-libras', { arte: 'cordel' }));
  });

  it('o que o evento precisa: busca sem acento', async () => {
    await abrirTela('pecas');
    await fireEvent.changeText(screen.getByLabelText('Buscar'), 'programacao');
    expect(screen.getByRole('button', { name: 'Programação' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Idade' })).toBeNull();
  });
});
