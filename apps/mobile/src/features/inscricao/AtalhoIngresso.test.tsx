import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { AtalhoIngresso } from './AtalhoIngresso';
import { INGRESSO } from './fixtures';

it('ingresso no topo com "Mostrar QR"', async () => {
  const onMostrar = jest.fn();
  await render(<ProvedorKit><AtalhoIngresso ingresso={INGRESSO} onMostrar={onMostrar} /></ProvedorKit>);
  expect(screen.getByRole('image', { name: /^COCAL 2026/ })).toBeTruthy();
  expect(screen.getByText(/^Congressista/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Mostrar QR' }));
  expect(onMostrar).toHaveBeenCalled();
});
