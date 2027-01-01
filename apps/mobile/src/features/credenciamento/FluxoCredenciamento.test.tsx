/** Cenários de 04-ingresso-e-credenciamento.feature no aparelho da equipe. */
import { AccessibilityInfo, Pressable, Text } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { ErroApi } from '../../shared/api/cliente';
import type { Requisitor } from '../../shared/api/cliente';
import { cofreEmMemoria } from '../../shared/armazenamento/cofre';
import { ProvedorCredenciamento } from './ProvedorCredenciamento';
import { FluxoCredenciamento } from './FluxoCredenciamento';
import type { PropsLeitor } from '../../shared/portao/LeitorCamera';
import type { CheckinLocal } from './modelo';
import { AGORA, ANA, CAIO, PACOTE, token } from './fixtures';

let proximaLeitura = '';
function LeitorFalso({ onLer }: PropsLeitor) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Simular leitura" onPress={() => onLer(proximaLeitura)}>
      <Text>Câmera</Text>
    </Pressable>
  );
}

function rede() {
  const estado = { online: true, enviados: [] as CheckinLocal[] };
  const requisitar = (async (metodo: string, caminho: string, opcoes?: { corpo?: { checkins: CheckinLocal[] } }) => {
    if (!estado.online) throw new ErroApi(0, 'sem_conexao', 'Sem internet.');
    if (caminho.endsWith('/pacote')) return { status: 200, dados: PACOTE, etag: null };
    if (metodo === 'POST') estado.enviados.push(...(opcoes?.corpo?.checkins ?? []));
    return { status: 200, dados: { resultado: [] }, etag: null };
  }) as Requisitor;
  return { estado, requisitar };
}

let numero = 0;
async function montar(servidor = rede(), cofre = cofreEmMemoria()) {
  const vibrar = jest.fn();
  await render(
    <ProvedorKit>
      <ProvedorCredenciamento slug="cocal-2026" requisitar={servidor.requisitar} cofre={cofre} gerarId={() => `00000000-0000-4000-8000-${String(++numero).padStart(12, '0')}`} agora={() => AGORA}>
        <FluxoCredenciamento Leitor={LeitorFalso} vibrar={vibrar} onSair={jest.fn()} agora={() => AGORA} />
      </ProvedorCredenciamento>
    </ProvedorKit>,
  );
  await screen.findByRole('button', { name: 'Procurar pelo nome' });
  return { ...servidor, vibrar };
}

async function ler(texto: string) {
  proximaLeitura = texto;
  const proximo = screen.queryByRole('button', { name: 'Próximo' });
  if (proximo) await fireEvent.press(proximo);
  await fireEvent.press(screen.getByRole('button', { name: 'Simular leitura' }));
}

beforeEach(() => jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined));
afterEach(() => jest.restoreAllMocks());

describe('FluxoCredenciamento', () => {
  it('check-in válido: "Pode entrar", vibração e o pedido de Libras com a orientação', async () => {
    const { estado, vibrar } = await montar();
    await ler(token(CAIO));
    expect(await screen.findByRole('header', { name: 'Pode entrar' })).toBeTruthy();
    expect(screen.getByText('Caio Ponte')).toBeTruthy();
    expect(screen.getByText('Precisa de intérprete de Libras')).toBeTruthy();
    expect(vibrar).toHaveBeenCalledWith('valido');
    await waitFor(() => expect(estado.enviados).toEqual([expect.objectContaining({ ingressoId: CAIO, portao: 'Portão 1', metodo: 'qr' })]));
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(expect.stringContaining('Pode entrar. Caio Ponte'));
  });

  it('check-in repetido mostra hora e portão do primeiro, com vibração de alerta', async () => {
    const { vibrar } = await montar();
    await ler(token(ANA));
    expect(await screen.findByRole('header', { name: 'Já entrou hoje' })).toBeTruthy();
    expect(screen.getByText('Primeiro check-in hoje às 08:12 · Portão 2.')).toBeTruthy();
    expect(vibrar).toHaveBeenCalledWith('repetido');
  });

  it('o mesmo QR duas vezes neste aparelho: a segunda é "já entrou"', async () => {
    await montar();
    await ler(token(CAIO));
    await screen.findByRole('header', { name: 'Pode entrar' });
    await ler(token(CAIO));
    expect(await screen.findByRole('header', { name: 'Já entrou hoje' })).toBeTruthy();
  });

  it('a busca já mostra "já entrou" para quem entrou por este aparelho (F7)', async () => {
    await montar();
    await ler(token(CAIO));
    await screen.findByRole('header', { name: 'Pode entrar' });
    await fireEvent.press(screen.getByRole('button', { name: 'Próximo' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Procurar pelo nome' }));
    await fireEvent.changeText(screen.getByLabelText('Nome da pessoa'), 'caio');
    expect(await screen.findByRole('button', { name: /^Caio Ponte, .*já entrou hoje/ })).toBeTruthy();
  });

  it('QR com assinatura inválida: "Ingresso não reconhecido" e a orientação', async () => {
    const { vibrar } = await montar();
    await ler(token(CAIO, { privada: new Uint8Array(32).fill(9) }));
    expect(await screen.findByRole('header', { name: 'Ingresso não reconhecido' })).toBeTruthy();
    expect(screen.getByText('Peça para abrir o ingresso no app ou busque pelo nome.')).toBeTruthy();
    expect(vibrar).toHaveBeenCalledWith('invalido');
  });

  it('sem internet: 12 leituras aceitas, "12 na fila", e a fila zera quando a internet volta', async () => {
    const servidor = rede();
    await montar(servidor);
    servidor.estado.online = false;
    for (let indice = 0; indice < 12; indice++) {
      await ler(token(`01900000-0000-7000-8000-0000000001${String(indice).padStart(2, '0')}`));
      await screen.findByRole('header', { name: 'Pode entrar' });
    }
    await fireEvent.press(screen.getByRole('button', { name: 'Próximo' }));
    expect(await screen.findByText('12 na fila. Enviamos quando a internet voltar.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /^Portão 1, / }));
    servidor.estado.online = true;
    await fireEvent.press(screen.getByRole('button', { name: 'Atualizar a lista' }));
    expect(await screen.findByText('Tudo enviado.')).toBeTruthy();
    expect(servidor.estado.enviados).toHaveLength(12);
  });

  it('check-in manual: busca pelo nome, exige documento e vai para a fila como manual', async () => {
    const { estado } = await montar();
    await fireEvent.press(screen.getByRole('button', { name: 'Procurar pelo nome' }));
    await fireEvent.changeText(screen.getByLabelText('Nome da pessoa'), 'Caio');
    expect(screen.getByText('1 pessoa encontrada.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Caio Ponte, Congressista' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Fazer check-in manual' }));
    expect(screen.getByText('Confira um documento com foto antes do check-in manual.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Conferi um documento com foto' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Fazer check-in manual' }));
    expect(await screen.findByRole('header', { name: 'Pode entrar' })).toBeTruthy();
    await waitFor(() => expect(estado.enviados).toEqual([expect.objectContaining({ ingressoId: CAIO, metodo: 'manual', documentoConferido: true })]));
  });

  it('troca de portão fica guardada para as próximas leituras', async () => {
    const { estado } = await montar();
    await fireEvent.press(screen.getByRole('button', { name: /^Portão 1, / }));
    await fireEvent.changeText(screen.getByLabelText('Portão'), 'Portão 3');
    await fireEvent.press(screen.getByRole('button', { name: 'Abrir a câmera' }));
    await ler(token(CAIO));
    await waitFor(() => expect(estado.enviados[0]?.portao).toBe('Portão 3'));
  });
});

describe('sem lista no aparelho', () => {
  it('sem internet na primeira vez, explica e oferece baixar', async () => {
    const servidor = rede();
    servidor.estado.online = false;
    await render(
      <ProvedorKit>
        <ProvedorCredenciamento slug="cocal-2026" requisitar={servidor.requisitar} cofre={cofreEmMemoria()} gerarId={() => 'x'}>
          <FluxoCredenciamento Leitor={LeitorFalso} vibrar={jest.fn()} onSair={jest.fn()} />
        </ProvedorCredenciamento>
      </ProvedorKit>,
    );
    expect(await screen.findByRole('button', { name: 'Baixar a lista' })).toBeTruthy();
    servidor.estado.online = true;
    await fireEvent.press(screen.getByRole('button', { name: 'Baixar a lista' }));
    expect(await screen.findByRole('button', { name: 'Procurar pelo nome' })).toBeTruthy();
  });
});
