import { contagemDaBusca } from './busca';

it('só conta a partir de 2 letras e diz por extenso quantas pessoas achou', () => {
  expect(contagemDaBusca('a', 3)).toBeNull();
  expect(contagemDaBusca('an', 0)).toBe('Ninguém com esse nome na lista.');
  expect(contagemDaBusca('an', 1)).toBe('1 pessoa encontrada.');
  expect(contagemDaBusca('ana', 4)).toBe('4 pessoas encontradas.');
});
