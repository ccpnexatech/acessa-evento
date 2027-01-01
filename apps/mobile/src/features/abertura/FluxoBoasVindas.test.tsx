import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { FluxoBoasVindas } from './FluxoBoasVindas';

const montar = async () => {
  const onEntrar = jest.fn();
  await render(<ProvedorKit><FluxoBoasVindas onEntrar={onEntrar} /></ProvedorKit>);
  return onEntrar;
};
const tocar = (nome: string) => fireEvent.press(screen.getByRole('button', { name: nome }));

describe('FluxoBoasVindas', () => {
  it('abre com a marca, e quem já tem conta vai direto', async () => {
    const onEntrar = await montar();
    expect(screen.getByRole('header', { name: 'Picote' })).toBeOnTheScreen();
    await tocar('Já tenho conta');
    expect(onEntrar).toHaveBeenCalledTimes(1);
  });

  it('o guia tem três páginas, diz em qual a pessoa está e termina no acesso', async () => {
    const onEntrar = await montar();
    await tocar('Começar');
    expect(screen.getByRole('header', { name: 'Ache o evento pelo dia' })).toBeOnTheScreen();
    expect(screen.getByRole('progressbar', { name: 'Parte 1 de 3' })).toBeOnTheScreen();
    await tocar('Próximo');
    expect(screen.getByRole('header', { name: 'Monte a sua agenda' })).toBeOnTheScreen();
    await tocar('Próximo');
    expect(screen.getByRole('header', { name: 'Entre com o celular' })).toBeOnTheScreen();
    await tocar('Começar');
    expect(onEntrar).toHaveBeenCalledTimes(1);
  });

  it('dá para pular em qualquer página', async () => {
    const onEntrar = await montar();
    await tocar('Começar');
    await tocar('Pular');
    expect(onEntrar).toHaveBeenCalledTimes(1);
  });
});
