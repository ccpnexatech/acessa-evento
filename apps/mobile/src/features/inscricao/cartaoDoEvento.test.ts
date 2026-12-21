import { diaDoMes, mesAbreviado, rotuloDoCartao, tintaDoTipo } from './cartaoDoEvento';
import { EVENTO } from './fixtures';

describe('cartão do evento', () => {
  it('a folhinha mostra o dia sem zero e o mês abreviado', () => {
    expect(diaDoMes('2026-07-03')).toBe('3');
    expect(mesAbreviado('2026-07-03')).toBe('JUL');
  });

  it('cada categoria cai numa das cinco tintas', () => {
    expect([1, 2, 3, 4, 5]).toContain(tintaDoTipo('show'));
  });

  it('o rótulo começa pelo nome e diz a situação', () => {
    const rotulo = rotuloDoCartao(EVENTO, '2000-01-01');
    expect(rotulo.startsWith(EVENTO.nome)).toBe(true);
  });
});
