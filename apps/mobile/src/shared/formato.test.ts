import { periodo, reais } from './formato';

describe('formato', () => {
  it('formata valores em reais', () => {
    expect(reais(45000).replace(/\s/g, ' ')).toBe('R$ 450,00');
  });

  it('escreve o período do evento por extenso', () => {
    expect(periodo('2026-07-01', '2026-07-03')).toBe('1 a 3 de julho de 2026');
    expect(periodo('2026-07-30', '2026-08-02')).toBe('30 de julho a 2 de agosto de 2026');
    expect(periodo('2026-07-01', '2026-07-01')).toBe('1 de julho de 2026');
    // Relatório U6: anos diferentes aparecem os dois.
    expect(periodo('2026-11-20', '2027-02-18')).toBe('20 de novembro de 2026 a 18 de fevereiro de 2027');
  });
});
