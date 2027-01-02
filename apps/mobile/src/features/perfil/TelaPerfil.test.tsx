import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { StyleSheet } from 'react-native';
import type { TextStyle } from 'react-native';
import { TelaLetraContraste } from './TelaLetraContraste';
import { TelaOQueAjuda } from './TelaOQueAjuda';
import { TelaPerfil } from './TelaPerfil';
import { TelaSeusDados } from './TelaSeusDados';

const BASE = { nome: 'Ana', jaFoi: [], ajudas: '', avisosNovos: 0, equipe: null, organiza: false, ir: jest.fn(), onSair: jest.fn() } as const;
const FORRO = { slug: 'forro', nome: 'Forró', inicio: '2026-01-10', fim: '2026-01-10', local: 'Praça' };

describe('TelaPerfil', () => {
  it('mostra o que é da pessoa e leva a cada lugar', async () => {
    const ir = jest.fn();
    await render(<ProvedorKit><TelaPerfil {...BASE} ajudas="Libras, Legenda" avisosNovos={2} ir={ir} /></ProvedorKit>);
    expect(screen.getByRole('header', { name: 'Ana' })).toBeTruthy();
    expect(screen.getByText('Libras, Legenda')).toBeTruthy();
    expect(screen.getByText('2 novos')).toBeTruthy();
    for (const nome of ['Editar perfil', 'Ver eventos', 'O que ajuda você', 'Avisos', 'Pagamento', 'Criar um evento', 'Letra e contraste', 'Ajuda', 'Termos e privacidade']) await fireEvent.press(screen.getByRole('button', { name: nome }));
    expect(ir.mock.calls.flat()).toEqual(['dados', 'eventos', 'ajudas', 'avisos', 'pagamento', 'organizar', 'letra', 'ajuda', 'termos']);
  });

  it('guarda os eventos a que a pessoa foi: um, dois e muitos', async () => {
    await render(<ProvedorKit><TelaPerfil {...BASE} organiza jaFoi={[FORRO]} /></ProvedorKit>);
    expect(screen.getByText('Já foi a 1 evento')).toBeTruthy();
    expect(screen.getByRole('image', { name: 'Forró, jan de 2026' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Meus eventos' })).toBeTruthy();
    await screen.unmount();
    await render(<ProvedorKit><TelaPerfil {...BASE} jaFoi={['a', 'b', 'c'].map((slug) => ({ ...FORRO, slug }))} /></ProvedorKit>);
    expect(screen.getByText('Já foi a 3 eventos')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ver todos os eventos a que você foi' })).toBeTruthy();
  });

  it('o cartão da equipe só aparece para quem trabalha num evento', async () => {
    const onAbrir = jest.fn();
    await render(<ProvedorKit><TelaPerfil {...BASE} /></ProvedorKit>);
    expect(screen.queryByRole('button', { name: /Você é da equipe/ })).toBeNull();
    await screen.unmount();
    await render(<ProvedorKit><TelaPerfil {...BASE} equipe={{ texto: 'Feira', onAbrir }} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('button', { name: 'Você é da equipe. Feira' }));
    expect(onAbrir).toHaveBeenCalled();
  });

  it('pede confirmação antes de sair', async () => {
    const onSair = jest.fn();
    await render(<ProvedorKit><TelaPerfil {...BASE} onSair={onSair} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('button', { name: 'Sair da conta' }));
    expect(onSair).not.toHaveBeenCalled();
    expect(await screen.findByText('Sair da conta?')).toBeTruthy();
    const confirmar = screen.getAllByRole('button', { name: 'Sair' }).at(-1);
    if (confirmar) await fireEvent.press(confirmar);
    expect(onSair).toHaveBeenCalled();
  });

  it('com fila pendente, diz quantas entradas se perdem e deixa ficar (U4)', async () => {
    const onSair = jest.fn();
    await render(<ProvedorKit><TelaPerfil {...BASE} onSair={onSair} contarPendentes={async () => 3} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('button', { name: 'Sair da conta' }));
    expect(await screen.findByText(/3 entradas registradas neste celular ainda não foram enviadas/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ficar e enviar depois' }));
    expect(onSair).not.toHaveBeenCalled();
    expect(screen.queryByText('Há entradas na fila')).toBeNull();
  });

});

describe('TelaSeusDados', () => {
  it('baixa os dados e mostra o erro em texto se falhar (F3)', async () => {
    const onBaixarDados = jest.fn(async () => { throw new Error('Sem internet.'); });
    await render(<ProvedorKit><TelaSeusDados nome="Ana" email="a@b.co" onVoltar={jest.fn()} onBaixarDados={onBaixarDados} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('button', { name: 'Baixar seus dados' }));
    expect(onBaixarDados).toHaveBeenCalled();
    expect(await screen.findByText('Sem internet.')).toBeTruthy();
  });

  it('excluir a conta pede confirmação, diz o que fica e só fecha se der certo (F3)', async () => {
    let falhar = true;
    const onExcluirConta = jest.fn(async () => { if (falhar) throw new Error('Sem internet.'); });
    await render(<ProvedorKit><TelaSeusDados nome="Ana" email="a@b.co" onVoltar={jest.fn()} onExcluirConta={onExcluirConta} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('button', { name: 'Excluir a conta' }));
    expect(await screen.findByText(/Não dá para voltar atrás/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar e excluir' }));
    expect(onExcluirConta).not.toHaveBeenCalled();
    await fireEvent.press(screen.getAllByRole('button', { name: 'Excluir a conta' }).at(-1) as never);
    expect(await screen.findByText('Sem internet.')).toBeTruthy();
    expect(screen.getByText('Excluir agora?')).toBeTruthy();
    falhar = false;
    await fireEvent.press(screen.getAllByRole('button', { name: 'Excluir a conta' }).at(-1) as never);
    await waitFor(() => expect(onExcluirConta).toHaveBeenCalledTimes(2));
  });

  it('mostra o nome do crachá e o e-mail', async () => {
    await render(<ProvedorKit><TelaSeusDados nome="Ana" email="ana@exemplo.org" onVoltar={jest.fn()} /></ProvedorKit>);
    expect(screen.getByLabelText('E-mail: ana@exemplo.org')).toBeTruthy();
  });
});

describe('TelaLetraContraste', () => {
  it('muda letra, contraste, movimento e vibração na hora', async () => {
    await render(<ProvedorKit><TelaLetraContraste onVoltar={jest.fn()} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('radio', { name: 'Grande' }));
    expect(screen.getByRole('radio', { name: 'Grande', checked: true })).toBeTruthy();
    expect(StyleSheet.flatten(screen.getByText('Abre às 8h', { includeHiddenElements: true }).props.style as TextStyle)?.fontSize).toBeCloseTo(38.4);
    for (const nome of ['Contraste alto', 'Menos movimento']) {
      await fireEvent.press(screen.getByRole('switch', { name: nome, checked: false }));
      expect(screen.getByRole('switch', { name: nome, checked: true })).toBeTruthy();
    }
    await fireEvent.press(screen.getByRole('switch', { name: 'Vibrar de leve ao tocar', checked: true }));
    expect(screen.getByRole('switch', { name: 'Vibrar de leve ao tocar', checked: false })).toBeTruthy();
  });
});

describe('TelaOQueAjuda', () => {
  it('liga e desliga cada recurso', async () => {
    const onMudar = jest.fn();
    await render(<ProvedorKit><TelaOQueAjuda interesses={{ recursos: ['libras'], tipos: [] }} onMudar={onMudar} onVoltar={jest.fn()} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Legenda' }));
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Libras' }));
    expect(onMudar.mock.calls).toEqual([[{ recursos: ['libras', 'legenda'], tipos: [] }], [{ recursos: [], tipos: [] }]]);
  });
});
