import { fireEvent, render, screen } from '@testing-library/react-native';
import { xilos } from '@acessa-evento/xilos';
import { ProvedorKit } from '@acessa-evento/ui';
import { cofreEmMemoria } from '../../shared/armazenamento/cofre';
import { lerInteresses } from '../../shared/vitrine/interesses';
import { FluxoBoasVindas } from './FluxoBoasVindas';
import { PEDIDOS } from './modelo';

const montar = async (extra: { rever?: boolean } = {}) => {
  const cofre = cofreEmMemoria();
  const onEntrar = jest.fn();
  const onExplorar = jest.fn();
  const vibrar = jest.fn();
  await render(<ProvedorKit cofre={cofre} adaptadores={{ vibrar }}><FluxoBoasVindas cofre={cofre} onEntrar={onEntrar} onExplorar={onExplorar} {...extra} /></ProvedorKit>);
  return { cofre, onEntrar, onExplorar, vibrar };
};

describe('FluxoBoasVindas', () => {
  it('abre com a gravura descrita e deixa entrar ou explorar direto', async () => {
    const { onEntrar, onExplorar } = await montar();
    expect(screen.getByRole('image', { name: xilos.boasVindas.alt })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Entrar ou criar conta' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Ver eventos sem entrar' }));
    expect([onEntrar.mock.calls.length, onExplorar.mock.calls.length]).toEqual([1, 1]);
  });

  it('percorre os 4 passos: contraste, vibração, interesses e o que o app pede', async () => {
    const { cofre, onExplorar, vibrar } = await montar();
    await fireEvent.press(screen.getByRole('button', { name: 'Começar' }));

    expect(screen.getByText('Passo 1 de 4')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: 'Sempre ligado' }));
    expect(await cofre.ler('preferencia-contraste')).toBe('ligado');
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));

    expect(screen.getByText('Passo 2 de 4')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Vibrar de leve ao tocar' }));
    expect(await cofre.ler('preferencia-vibracao')).toBe('desligada');
    vibrar.mockClear();
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    expect(vibrar).not.toHaveBeenCalled();

    expect(screen.getByText('Passo 3 de 4')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('togglebutton', { name: 'Com Libras' }));
    await fireEvent.press(screen.getByRole('togglebutton', { name: 'Shows' }));
    expect(await lerInteresses(cofre)).toEqual({ recursos: ['libras'], tipos: ['show'] });
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));

    expect(screen.getByText('Passo 4 de 4')).toBeOnTheScreen();
    for (const pedido of PEDIDOS) expect(screen.getByText(pedido.texto)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));

    expect(screen.getByRole('header', { name: 'Tudo pronto' })).toBeOnTheScreen();
    expect(screen.getByText('Alto contraste: sempre ligado')).toBeOnTheScreen();
    expect(screen.getByText('Vibração: desligada')).toBeOnTheScreen();
    expect(screen.getByText('Interesses: 2 escolhidos')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Explorar eventos' }));
    expect(onExplorar).toHaveBeenCalled();
  });

  it('pular leva ao fim, e voltar volta um passo', async () => {
    await montar();
    await fireEvent.press(screen.getByRole('button', { name: 'Começar' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Voltar' }));
    expect(screen.getByText('Passo 1 de 4')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Pular as boas-vindas' }));
    expect(screen.getByRole('header', { name: 'Tudo pronto' })).toBeOnTheScreen();
  });

  it('revendo pelo Perfil, começa nos ajustes e termina com "Concluir"', async () => {
    const { onEntrar } = await montar({ rever: true });
    expect(screen.getByText('Passo 1 de 4')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Pular as boas-vindas' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Concluir' }));
    expect(onEntrar).toHaveBeenCalled();
  });
});
