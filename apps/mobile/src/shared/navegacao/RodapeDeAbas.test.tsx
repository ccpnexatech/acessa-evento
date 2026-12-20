import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { RodapeDeAbas } from './RodapeDeAbas';

const estado = (index: number): BottomTabBarProps['state'] => ({
  index,
  routes: ['index', 'explorar', 'ingresso', 'perfil'].map((name) => ({ key: `${name}-chave`, name })),
});

const montar = async (index: number, navigateToTab = jest.fn()) => {
  const props = { state: estado(index), navigateToTab } as unknown as BottomTabBarProps;
  await render(<ProvedorKit temaForcado="light"><RodapeDeAbas {...props} /></ProvedorKit>);
  return navigateToTab;
};

it('mostra as quatro abas com os ids que o E2E procura', async () => {
  await montar(0);
  for (const id of ['aba-agenda', 'aba-explorar', 'aba-ingresso', 'aba-perfil']) expect(screen.getByTestId(id)).toBeTruthy();
});

it('marca como selecionada só a aba da rota aberta', async () => {
  await montar(3);
  expect(screen.getByRole('tab', { name: 'Perfil' }).props.accessibilityState).toEqual({ selected: true });
  expect(screen.getByRole('tab', { name: 'Agenda' }).props.accessibilityState).toEqual({ selected: false });
});

it('tocar no ingresso, a ação central, abre a aba dele', async () => {
  const navegar = await montar(0);
  await fireEvent.press(screen.getByRole('tab', { name: 'Ingresso' }));
  expect(navegar).toHaveBeenCalledWith('ingresso-chave');
});
