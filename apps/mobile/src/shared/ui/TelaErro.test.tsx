import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProvedorKit } from '@acessa-evento/ui';
import { TelaErro } from './TelaErro';

it('explica o erro sem detalhes técnicos e oferece tentar de novo', async () => {
  const onTentarDeNovo = jest.fn();
  await render(<ProvedorKit><TelaErro onTentarDeNovo={onTentarDeNovo} /></ProvedorKit>);
  expect(screen.getByRole('header', { name: 'Algo deu errado' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Tentar de novo' }));
  expect(onTentarDeNovo).toHaveBeenCalled();
});
