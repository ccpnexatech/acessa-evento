import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { TemaProvider } from '../../shared/tema/TemaProvider';
import { TelaAjuda } from './TelaAjuda';

describe('TelaAjuda', () => {
  it('escolhe o alto contraste como um grupo de opções', async () => {
    await render(<TemaProvider><TelaAjuda nome="Ana" onSair={jest.fn()} /></TemaProvider>);
    expect(screen.getByRole('radio', { name: 'Como o sistema', checked: true })).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: 'Sempre ligado' }));
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Sempre ligado', checked: true })).toBeTruthy());
    expect(screen.getByRole('radio', { name: 'Como o sistema', checked: false })).toBeTruthy();
  });

  it('mostra quem entrou e pede confirmação antes de sair', async () => {
    const onSair = jest.fn();
    await render(<TemaProvider><TelaAjuda nome="Ana" onSair={onSair} /></TemaProvider>);
    expect(screen.getByText('Você entrou como Ana.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Sair' }));
    expect(onSair).not.toHaveBeenCalled();
    expect(await screen.findByText('Sair da conta?')).toBeTruthy();
    const botoes = screen.getAllByRole('button', { name: 'Sair' });
    await fireEvent.press(botoes[botoes.length - 1]!);
    expect(onSair).toHaveBeenCalled();
  });

  it('com fila pendente, diz quantas entradas se perdem e deixa ficar (U4)', async () => {
    const onSair = jest.fn();
    await render(<TemaProvider><TelaAjuda nome="Ana" onSair={onSair} contarPendentes={async () => 3} /></TemaProvider>);
    await fireEvent.press(screen.getByRole('button', { name: 'Sair' }));
    expect(await screen.findByText(/3 entradas registradas neste celular ainda não foram enviadas/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ficar e enviar depois' }));
    expect(onSair).not.toHaveBeenCalled();
    expect(screen.queryByText('Há entradas na fila')).toBeNull();
  });

  it('Credenciamento só aparece para a equipe', async () => {
    const onCredenciamento = jest.fn();
    await render(<TemaProvider><TelaAjuda nome="Ana" onSair={jest.fn()} /></TemaProvider>);
    expect(screen.queryByRole('button', { name: 'Credenciamento' })).toBeNull();
    await render(<TemaProvider><TelaAjuda nome="Ana" onSair={jest.fn()} onCredenciamento={onCredenciamento} /></TemaProvider>);
    await fireEvent.press(screen.getByRole('button', { name: 'Credenciamento' }));
    expect(onCredenciamento).toHaveBeenCalled();
  });

  it('abre o assistente do evento', async () => {
    const onAssistente = jest.fn();
    await render(<TemaProvider><TelaAjuda nome="Ana" onSair={jest.fn()} onAssistente={onAssistente} /></TemaProvider>);
    await fireEvent.press(screen.getByRole('button', { name: 'Assistente do evento' }));
    expect(onAssistente).toHaveBeenCalled();
  });
});
