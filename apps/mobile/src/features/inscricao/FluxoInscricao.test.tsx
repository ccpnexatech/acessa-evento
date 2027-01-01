/** Cenários de 02-inscricao-e-pagamento.feature na interface. */
import { AccessibilityInfo } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { ErroApi } from '../../shared/api/cliente';
import { FluxoInscricao } from './FluxoInscricao';
import { EVENTO, INGRESSO, apiFalsa, recusado, semRede } from './fixtures';
import type { Chamada } from './fixtures';
import type { Ingresso } from './modelo';

let numero = 0;
const gerarChave = () => `chave-${++numero}`;

const MEIA = { id: 't4', nome: 'Meia-entrada', descricao: 'Os três dias, metade do preço.', precoCentavos: 22500, esgotado: false, modalidade: 'meia' as const };
const EVENTO_COM_MEIA = { ...EVENTO, tipos: [...EVENTO.tipos, MEIA] };

async function montar(responder?: (chamada: Chamada) => Ingresso | Error, evento = EVENTO_COM_MEIA) {
  const { api, chamadas } = apiFalsa(responder);
  const onConcluido = jest.fn();
  await render(
    <ProvedorKit>
      <FluxoInscricao evento={evento} api={api} gerarChave={gerarChave} onConcluido={onConcluido} onVerIngresso={jest.fn()} onCancelar={jest.fn()} />
    </ProvedorKit>,
  );
  return { chamadas, onConcluido };
}

async function irAtePagamento(recursos: string[] = []) {
  await fireEvent.press(screen.getByRole('radio', { name: /^Congressista/ }));
  await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
  for (const texto of recursos) await fireEvent.press(screen.getByRole('switch', { name: texto }));
  await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
}

beforeEach(() => jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined));
afterEach(() => jest.restoreAllMocks());

describe('FluxoInscricao', () => {
  it('ingresso esgotado aparece com "Esgotado" e não pode ser escolhido', async () => {
    await montar();
    const umDia = screen.getByRole('radio', { name: /Um dia/ });
    expect(umDia.props.accessibilityLabel).toContain('Esgotado');
    expect(umDia.props.accessibilityState).toEqual({ checked: false, disabled: true });
    expect(screen.getByText('Esgotado')).toBeTruthy();
  });

  it('não avança sem escolher o ingresso', async () => {
    await montar();
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    expect(screen.getByText('Escolha um tipo de ingresso.')).toBeTruthy();
  });

  it('Pix aprovado: pede Libras, mostra o aviso de teste e comemora "Caio, você vai!"', async () => {
    const { chamadas, onConcluido } = await montar();
    await irAtePagamento(['Intérprete de Libras']);
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith('Passo 3 de 3, Pagamento');
    expect(screen.getByText('Ambiente de teste. Nenhum dinheiro é cobrado.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Pagar com Pix' }));
    expect(await screen.findByRole('header', { name: 'Caio, você vai!' })).toBeTruthy();
    expect(chamadas[0]?.pedido).toEqual({ tipoIngressoId: 't1', recursos: ['libras'], metodo: 'pix' });
    expect(onConcluido).toHaveBeenCalledWith(INGRESSO);
  });

  it('cartão recusado mostra a mensagem e a próxima tentativa usa outra chave', async () => {
    let vez = 0;
    const { chamadas } = await montar(() => (vez++ === 0 ? recusado() : INGRESSO));
    await irAtePagamento();
    await fireEvent.press(screen.getByRole('radio', { name: 'Cartão de crédito' }));
    await fireEvent.changeText(screen.getByLabelText('Número do cartão'), '4000000000000002');
    await fireEvent.press(screen.getByRole('button', { name: /^Pagar/ }));
    expect(await screen.findByText('Pagamento não aprovado. Tente outro cartão ou pague com Pix.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /^Pagar/ }));
    await screen.findByRole('header', { name: 'Caio, você vai!' });
    expect(chamadas[0]?.pedido.cartao).toEqual({ numero: '4000000000000002' });
    expect(chamadas[0]?.chave).not.toBe(chamadas[1]?.chave);
  });

  it('cartão com dígito errado não sai do aparelho', async () => {
    const { chamadas } = await montar();
    await irAtePagamento();
    await fireEvent.press(screen.getByRole('radio', { name: 'Cartão de crédito' }));
    await fireEvent.changeText(screen.getByLabelText('Número do cartão'), '4242 4242 4242 4241');
    await fireEvent.press(screen.getByRole('button', { name: /^Pagar/ }));
    expect(screen.getByText('Número de cartão inválido. Confira os dígitos.')).toBeTruthy();
    expect(chamadas).toHaveLength(0);
  });

  it('não cobra duas vezes: depois de cair a internet, tentar de novo usa a mesma chave', async () => {
    let vez = 0;
    const { chamadas } = await montar(() => (vez++ === 0 ? semRede() : INGRESSO));
    await irAtePagamento();
    await fireEvent.press(screen.getByRole('button', { name: 'Pagar com Pix' }));
    expect(await screen.findByText(/Não cobramos duas vezes/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Pagar com Pix' }));
    await screen.findByRole('header', { name: 'Caio, você vai!' });
    expect(chamadas.map((chamada) => chamada.chave)).toEqual([chamadas[0]?.chave, chamadas[0]?.chave]);
  });

  it('esgotou durante o pagamento: avisa e pede outro ingresso', async () => {
    await montar(() => new ErroApi(409, 'esgotado', 'O ingresso "Congressista" esgotou.'));
    await irAtePagamento();
    await fireEvent.press(screen.getByRole('button', { name: 'Pagar com Pix' }));
    expect(await screen.findByText('O ingresso "Congressista" esgotou.')).toBeTruthy();
  });

  it('meia-entrada: pede o motivo, diz o que levar e não pede documento (feature 09)', async () => {
    const { chamadas } = await montar();
    await fireEvent.press(screen.getByRole('radio', { name: /^Meia-entrada/ }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    expect(screen.getByRole('header', { name: 'Por que meia?' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /^Continuar, R\$/ }));
    expect(screen.getByText('Diga por que você tem direito à meia-entrada.')).toBeTruthy();
    expect(screen.queryByLabelText(/documento|foto/i)).toBeNull();
    await fireEvent.press(screen.getByRole('radio', { name: 'Estudo' }));
    expect(screen.getByText('Leve a carteira de estudante')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /^Continuar, R\$/ }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Pagar com Pix' }));
    await screen.findByRole('header', { name: 'Caio, você vai!' });
    expect(chamadas[0]?.pedido).toEqual({ tipoIngressoId: 't4', recursos: [], metodo: 'pix', motivoMeia: 'estudante' });
  });

  it('ingresso inteiro não pergunta motivo de meia', async () => {
    await montar();
    await fireEvent.press(screen.getByRole('radio', { name: /^Congressista/ }));
    expect(screen.queryByRole('radiogroup', { name: 'Motivo da meia-entrada' })).toBeNull();
  });

  it('de graça: sem pagamento, o último passo já garante o ingresso (ADR 0056)', async () => {
    const GRATIS = { id: 't9', nome: 'Entrada', descricao: null, precoCentavos: 0, esgotado: false };
    const { chamadas } = await montar(undefined, { ...EVENTO, tipos: [GRATIS] });
    expect(screen.getByRole('radio', { name: 'Entrada, De graça', checked: true })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Garantir meu ingresso' }));
    expect(await screen.findByRole('header', { name: 'Caio, você vai!' })).toBeTruthy();
    expect(chamadas[0]?.pedido).toEqual({ tipoIngressoId: 't9', recursos: [], metodo: 'pix' });
  });
});
