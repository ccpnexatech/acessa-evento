import { anterior, contagem, proximo } from './modelo';

describe('passos das boas-vindas', () => {
  it('anda em ordem, conta só os do meio e não passa das pontas', () => {
    expect(proximo('oi')).toBe('ver');
    expect(proximo('pedidos')).toBe('pronto');
    expect(proximo('pronto')).toBe('pronto');
    expect(anterior('ver')).toBe('oi');
    expect(anterior('oi')).toBe('oi');
    expect([contagem('oi'), contagem('ver'), contagem('pedidos'), contagem('pronto')]).toEqual([null, 'Passo 1 de 4', 'Passo 4 de 4', null]);
  });
});
