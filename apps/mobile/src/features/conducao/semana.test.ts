import { diasSugeridos } from './diasSugeridos';
import { confirmadosAte } from './semana';

it('quem chegou depois daquele dia não conta no total dele', () => {
  const dias = [{ dia: '2027-01-18', novos: 2 }, { dia: '2027-01-19', novos: 5 }, { dia: '2027-01-20', novos: 1 }];
  expect(dias.map(({ dia }) => confirmadosAte(dias, dia, 40))).toEqual([34, 39, 40]);
});

it('adiar sugere o mesmo dia da semana, com a mesma duração', () => {
  expect(diasSugeridos({ inicio: '2027-03-20', fim: '2027-03-21' }).map(({ dia }) => dia)).toEqual(['27/03/2027', '03/04/2027', '10/04/2027']);
});
