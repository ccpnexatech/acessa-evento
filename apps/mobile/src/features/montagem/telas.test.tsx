/** As jornadas de quem monta um evento (feature 14): criar só com o nome, completar, pôr peças, programar e abrir. */
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { cofreEmMemoria } from '../../shared/armazenamento/cofre';
import type { ApiDaMontagem } from './api';
import { EntradaDoEvento } from './EntradaDoEvento';
import { LISTAS_CHEIAS, montagemFalsa } from './fixtures';
import { ProvedorDaMontagem } from './ProvedorDaMontagem';
import { TelaCriar } from './TelaCriar';
import { TelaDaMontagem } from './TelaDaMontagem';

const HOJE = '2027-01-10';
const onIr = jest.fn();
const tocar = async (nome: string | RegExp, papel: 'button' | 'radio' | 'switch' | 'togglebutton' = 'button') => fireEvent.press(await screen.findByRole(papel, { name: nome }));
const abrir = (api: ApiDaMontagem, tela?: string) => render(
  <ProvedorKit>
    <ProvedorDaMontagem api={api} slug="encontro-2027" cofre={cofreEmMemoria()} hoje={HOJE} onVoltar={jest.fn()}>
      {tela ? <TelaDaMontagem tela={tela} onIr={onIr} onChamar={jest.fn()} onPedir={jest.fn()} onVoltar={jest.fn()} /> : <EntradaDoEvento novo={false} onIr={onIr} onSair={jest.fn()} />}
    </ProvedorDaMontagem>
  </ProvedorKit>,
);

beforeEach(() => { jest.clearAllMocks(); jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined); });

it('cria o evento com o nome e o tipo, e explica o que falta', async () => {
  const api = { criar: jest.fn(async () => 'mostra-2027') };
  const onCriado = jest.fn();
  await render(<ProvedorKit><TelaCriar api={api} quemCria="Ana" onCriado={onCriado} onSair={jest.fn()} /></ProvedorKit>);
  await tocar('Criar');
  expect(screen.getByText('Escreva o nome, com 3 letras ou mais.')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Nome do evento'), 'Mostra Arte do Barro');
  await tocar('Criar');
  expect(screen.getByText('Escolha o tipo de evento.')).toBeTruthy();
  await tocar('Feira ou exposição', 'radio');
  await tocar('Criar');
  await waitFor(() => expect(onCriado).toHaveBeenCalledWith('mostra-2027'));
  expect(api.criar).toHaveBeenCalledWith('Mostra Arte do Barro', expect.objectContaining({ id: 'exposicao' }), 'Ana');
});

it('não abre enquanto falta algo, e abre quando tudo está dito', async () => {
  const api = montagemFalsa({ semLugar: true, endereco: null, recursosOferecidos: ['libras'] }, { 'tipos-ingresso': LISTAS_CHEIAS['tipos-ingresso'] ?? [] });
  await abrir(api);
  await tocar('Abrir inscrições');
  expect(screen.getByText('Falta: lugar.')).toBeTruthy();
  await tocar(/^Lugar/);
  await fireEvent.changeText(screen.getByLabelText('Nome do lugar'), 'Casa do Artesão');
  await tocar('Pronto');
  expect(screen.getByText('Escreva o endereço. É por ele que as pessoas chegam.')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Endereço'), 'Rua das Flores, 10');
  await tocar('Pronto');
  await waitFor(() => expect(api.alterar).toHaveBeenCalledWith('encontro-2027', { local: 'Casa do Artesão', endereco: 'Rua das Flores, 10', transmissao: null, semLugar: false }));
  await tocar('Abrir inscrições');
  await tocar('Abrir');
  await screen.findByRole('button', { name: 'Ver os números' });
});

it('escolhe os dias tocando, e a hora anda de meia em meia', async () => {
  const api = montagemFalsa({ semDia: true });
  await abrir(api);
  await tocar(/^Dia e hora/);
  await tocar('Pronto');
  expect(screen.getByText('Escolha o dia.')).toBeTruthy();
  await tocar('mar', 'radio');
  await tocar('sábado, 13 de março');
  await tocar('domingo, 14 de março');
  await tocar('Começa meia hora depois');
  await tocar('Pronto');
  await waitFor(() => expect(api.alterar).toHaveBeenCalledWith('encontro-2027', { inicio: '2027-03-13', fim: '2027-03-14', abre: '09:30', fecha: '18:00', semDia: false }));
});

it('com gente inscrita, mostra o que muda antes de avisar', async () => {
  const api = montagemFalsa({ publicado: true, confirmados: 312 });
  await abrir(api);
  await tocar(/^Dia e hora/);
  await tocar('Começa meia hora depois');
  await tocar('Pronto');
  expect(await screen.findByLabelText('Horário: era 9h às 18h, agora é 9h30 às 18h')).toBeTruthy();
  await tocar('Mudar e avisar');
  await waitFor(() => expect(api.avisar).toHaveBeenCalledWith('encontro-2027', { titulo: 'Mudou: horário', corpo: 'Horário: era 9h às 18h, agora é 9h30 às 18h.' }));
  expect(api.adiar).not.toHaveBeenCalled();
});

it('o preço cria a inteira e a meia', async () => {
  const api = montagemFalsa();
  await abrir(api);
  await tocar(/^Ingressos/);
  await fireEvent.changeText(screen.getByLabelText('Preço em reais'), '60');
  await fireEvent.changeText(screen.getByLabelText('Vagas'), '100');
  await tocar('Pronto');
  await waitFor(() => expect(api.criar).toHaveBeenCalledTimes(2));
  await screen.findByRole('button', { name: /^Ingressos, R\$.60, 100 vagas/ });
});

it('coloca uma peça sugerida, e se a API recusar a tela volta e diz por quê', async () => {
  const api = montagemFalsa();
  await abrir(api);
  await tocar('Colocar Programação');
  await tocar(/^Programação, Falta preencher/);
  expect(onIr).toHaveBeenCalledWith('programacao');
  api.alterar.mockRejectedValueOnce(new Error('caiu'));
  await tocar('Colocar Certificado');
  await screen.findByText('Algo deu errado. Tente de novo.');
  expect(screen.getByRole('button', { name: 'Colocar Certificado' })).toBeTruthy();
});

it('procura uma peça por outra palavra e liga', async () => {
  const api = montagemFalsa();
  await abrir(api, 'procurar');
  await fireEvent.changeText(await screen.findByLabelText('Procurar'), 'desconto');
  expect(screen.queryByRole('switch', { name: 'Salas e mapa' })).toBeNull();
  await tocar('Cupom', 'switch');
  await waitFor(() => expect(api.alterar).toHaveBeenCalledWith('encontro-2027', { pecas: ['cupom'] }));
  await fireEvent.changeText(screen.getByLabelText('Procurar'), 'foguete');
  expect(screen.getByRole('button', { name: 'Pedir “foguete”' })).toBeTruthy();
});

it('cupom: cria, muda um ajuste e tira do evento', async () => {
  const api = montagemFalsa({ pecas: ['cupom'] });
  await abrir(api, 'cupom');
  await tocar('Novo cupom');
  await tocar('Pronto');
  expect(screen.getByText('Preencha: código.')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Código'), 'AMIGOS');
  await fireEvent.changeText(screen.getByLabelText('Desconto em %'), '20%');
  await fireEvent.changeText(screen.getByLabelText('Quantas vezes pode usar'), '50');
  await tocar('Pronto');
  await screen.findByRole('button', { name: 'AMIGOS, 20% de desconto, até 50 vezes, Todos' });
  await tocar('Um por pessoa', 'switch');
  await waitFor(() => expect(api.alterar).toHaveBeenCalledWith('encontro-2027', { ajustes: ['cupom.0=nao'] }));
  await tocar('Tirar do evento');
  await tocar('Tirar');
  await waitFor(() => expect(api.alterar).toHaveBeenLastCalledWith('encontro-2027', { pecas: [], ajustes: [] }));
  expect(api.tirar).toHaveBeenCalledWith('encontro-2027', 'itens-da-peca', 'novo1');
});

it('equipe: o convite vai para um e-mail de verdade, com o papel certo', async () => {
  const api = montagemFalsa({ pecas: ['equipe'] });
  await abrir(api, 'equipe');
  await tocar('Convidar alguém');
  await fireEvent.changeText(screen.getByLabelText('Nome'), 'Joana Reis');
  await fireEvent.changeText(screen.getByLabelText('E-mail'), 'joana');
  await tocar('Mandar convite');
  expect(screen.getByText('Escreva o e-mail da pessoa.')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('E-mail'), 'joana@exemplo.com');
  await tocar('Avisos', 'radio');
  await tocar('Mandar convite');
  await waitFor(() => expect(api.convidar).toHaveBeenCalledWith('encontro-2027', { nome: 'Joana Reis', email: 'joana@exemplo.com', papeis: ['comunicacao'] }));
});

it('programação: sala ocupada vira um botão que resolve', async () => {
  const api = montagemFalsa({ pecas: ['programacao'] }, LISTAS_CHEIAS);
  await abrir(api, 'programacao');
  expect(await screen.findByText('2 ao mesmo tempo')).toBeTruthy();
  await tocar('Livre das 10h às 13h');
  await fireEvent.changeText(screen.getByLabelText('O que vai acontecer'), 'Roda de conversa');
  for (let vez = 0; vez < 10; vez += 1) await tocar('Quinze minutos depois');
  expect(screen.getByText('Auditório já tem Oficina nesse horário.')).toBeTruthy();
  await tocar('Empurrar a seguinte');
  await waitFor(() => expect(api.criar).toHaveBeenCalledWith('encontro-2027', 'atividades', expect.objectContaining({ titulo: 'Roda de conversa', salaId: 's1', inicio: '2027-03-13T15:30:00.000Z' })));
  expect(api.mudar).toHaveBeenCalledWith('encontro-2027', 'atividades', 'a2', { inicio: '2027-03-13T16:30:00.000Z', fim: '2027-03-13T17:30:00.000Z' });
});

it('programação: cola um texto, confere e coloca salas, pessoas e atividades', async () => {
  const api = montagemFalsa({ pecas: ['programacao'] });
  await abrir(api, 'programacao');
  await tocar(/^Colar um texto/);
  await tocar('Ler o texto');
  expect(screen.getByText('Não achei horários. Comece cada linha com a hora, como 9h.')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Texto da programação'), '9h Abertura, Auditório\n10h às 11h Oficina, Sala 1, Bruno Lima');
  await tocar('Ler o texto');
  await screen.findByRole('header', { name: 'Achei 2 atividades' });
  await tocar('Colocar na programação');
  await screen.findByRole('button', { name: /^Oficina\. Sala 1\. até 11h\. Bruno Lima/ });
  expect(api.criar).toHaveBeenCalledTimes(5);
});

it('sala com atividade não sai antes de mudar a atividade', async () => {
  const api = montagemFalsa({ pecas: ['salas'] }, LISTAS_CHEIAS);
  await abrir(api, 'salas');
  await tocar(/^Auditório/);
  await tocar('Tirar a sala');
  expect(screen.getByText('Mude antes o que acontece nela: 2 atividades.')).toBeTruthy();
  expect(api.tirar).not.toHaveBeenCalled();
});

it('a demonstração anda passo a passo e termina no botão de fazer', async () => {
  // Com "reduzir movimento" a demonstração não anda sozinha: a pessoa passa.
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
  await abrir(montagemFalsa({ pecas: ['cupom'] }), 'cupom');
  await tocar('Veja como funciona, 12 segundos');
  expect(screen.getByText('É o que a pessoa digita.')).toBeTruthy();
  for (let passo = 0; passo < 4; passo += 1) await tocar('Próximo');
  await screen.findByText('Pronto. É só isso.');
  await tocar('Fazer o meu');
  await screen.findByRole('header', { name: 'Novo cupom' });
});

it('só a administração monta o evento', async () => {
  await abrir(montagemFalsa({ papeis: ['credenciamento'] }));
  await screen.findByText('Só a administração do evento abre esta parte');
});
