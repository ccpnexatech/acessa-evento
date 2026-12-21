import { formatarCartao, luhnValido } from './pagamento';

describe('pagamento', () => {
  it('agrupa o cartão de 4 em 4 e confere com Luhn', () => {
    expect(formatarCartao('4242a4242424242424242')).toBe('4242 4242 4242 4242 424');
    expect(luhnValido('4242 4242 4242 4242')).toBe(true);
    expect(luhnValido('4242 4242 4242 4241')).toBe(false);
    expect(luhnValido('42')).toBe(false);
  });
});
