import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { TelaPerfil } from './TelaPerfil';

describe('TelaPerfil', () => {
  it('mostra nome e e-mail, desliga a vibração e leva a montar evento e rever as boas-vindas', async () => {
    const [onOrganizar, onBoasVindas] = [jest.fn(), jest.fn()];
    await render(<ProvedorKit><TelaPerfil nome="Ana" email="ana@exemplo.org" onSair={jest.fn()} onOrganizar={onOrganizar} onBoasVindas={onBoasVindas} /></ProvedorKit>);
    expect(screen.getByLabelText('Você entrou como Ana, ana@exemplo.org.')).toBeOnTheScreen();
    const vibrar = screen.getByRole('checkbox', { name: 'Vibrar de leve ao tocar' });
    expect(vibrar.props.accessibilityState).toMatchObject({ checked: true });
    await fireEvent.press(vibrar);
    expect(screen.getByRole('checkbox', { name: 'Vibrar de leve ao tocar' }).props.accessibilityState).toMatchObject({ checked: false });
    await fireEvent.press(screen.getByRole('button', { name: 'Montar meu evento' }));
    await fireEvent.press(screen.getByRole('button', { name: /^Rever as boas-vindas/ }));
    expect([onOrganizar.mock.calls.length, onBoasVindas.mock.calls.length]).toEqual([1, 1]);
  });

  it('escolhe o alto contraste como um grupo de opções', async () => {
    await render(<ProvedorKit><TelaPerfil nome="Ana" onSair={jest.fn()} /></ProvedorKit>);
    expect(screen.getByRole('radio', { name: 'Como o sistema', checked: true })).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: 'Sempre ligado' }));
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Sempre ligado', checked: true })).toBeTruthy());
    expect(screen.getByRole('radio', { name: 'Como o sistema', checked: false })).toBeTruthy();
  });

  it('mostra quem entrou e pede confirmação antes de sair', async () => {
    const onSair = jest.fn();
    await render(<ProvedorKit><TelaPerfil nome="Ana" onSair={onSair} /></ProvedorKit>);
    expect(screen.getByLabelText('Você entrou como Ana.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Sair' }));
    expect(onSair).not.toHaveBeenCalled();
    expect(await screen.findByText('Sair da conta?')).toBeTruthy();
    const confirmar = screen.getAllByRole('button', { name: 'Sair' }).at(-1);
    if (confirmar) await fireEvent.press(confirmar);
    expect(onSair).toHaveBeenCalled();
  });

  it('com fila pendente, diz quantas entradas se perdem e deixa ficar (U4)', async () => {
    const onSair = jest.fn();
    await render(<ProvedorKit><TelaPerfil nome="Ana" onSair={onSair} contarPendentes={async () => 3} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('button', { name: 'Sair' }));
    expect(await screen.findByText(/3 entradas registradas neste celular ainda não foram enviadas/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ficar e enviar depois' }));
    expect(onSair).not.toHaveBeenCalled();
    expect(screen.queryByText('Há entradas na fila')).toBeNull();
  });

  it('Credenciamento só aparece para a equipe', async () => {
    const onCredenciamento = jest.fn();
    await render(<ProvedorKit><TelaPerfil nome="Ana" onSair={jest.fn()} /></ProvedorKit>);
    expect(screen.queryByRole('button', { name: 'Credenciamento' })).toBeNull();
    await render(<ProvedorKit><TelaPerfil nome="Ana" onSair={jest.fn()} onCredenciamento={onCredenciamento} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('button', { name: 'Credenciamento' }));
    expect(onCredenciamento).toHaveBeenCalled();
  });

  it('abre o assistente do evento', async () => {
    const onAssistente = jest.fn();
    await render(<ProvedorKit><TelaPerfil nome="Ana" onSair={jest.fn()} onAssistente={onAssistente} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('button', { name: 'Assistente do evento' }));
    expect(onAssistente).toHaveBeenCalled();
  });

  it('baixa os dados e mostra o erro em texto se falhar (F3)', async () => {
    const onBaixarDados = jest.fn(async () => { throw new Error('Sem internet.'); });
    await render(<ProvedorKit><TelaPerfil nome="Ana" onSair={jest.fn()} onBaixarDados={onBaixarDados} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('button', { name: 'Baixar meus dados' }));
    expect(onBaixarDados).toHaveBeenCalled();
    expect(await screen.findByText('Sem internet.')).toBeTruthy();
  });

  it('excluir a conta pede confirmação, diz o que fica e só fecha se der certo (F3)', async () => {
    let falhar = true;
    const onExcluirConta = jest.fn(async () => { if (falhar) throw new Error('Sem internet.'); });
    await render(<ProvedorKit><TelaPerfil nome="Ana" onSair={jest.fn()} onExcluirConta={onExcluirConta} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('button', { name: 'Excluir minha conta' }));
    expect(onExcluirConta).not.toHaveBeenCalled();
    expect(await screen.findByText(/não dá para desfazer/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Excluir conta' }));
    expect(await screen.findByText('Sem internet.')).toBeTruthy();
    expect(screen.getByText('Excluir sua conta?')).toBeTruthy();
    falhar = false;
    await fireEvent.press(screen.getByRole('button', { name: 'Excluir conta' }));
    await waitFor(() => expect(onExcluirConta).toHaveBeenCalledTimes(2));
  });

  it('abre termos e privacidade', async () => {
    const onTermos = jest.fn();
    const onPrivacidade = jest.fn();
    await render(<ProvedorKit><TelaPerfil nome="Ana" onSair={jest.fn()} onTermos={onTermos} onPrivacidade={onPrivacidade} /></ProvedorKit>);
    await fireEvent.press(screen.getByRole('button', { name: 'Termos de uso' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Política de privacidade' }));
    expect(onTermos).toHaveBeenCalled();
    expect(onPrivacidade).toHaveBeenCalled();
  });
});
