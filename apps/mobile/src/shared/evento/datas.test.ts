import { diaPorExtenso, diasEntre, horaFalada, horaLida, periodoFalado, quandoEscrito } from './datas';
import { haQuantoTempo } from './haQuantoTempo';
import { quantoFalta } from './quantoFalta';

describe('dias e horas como se fala', () => {
  it('escreve e lê a hora', () => {
    expect([horaFalada('19:00'), horaFalada('17:30'), horaFalada('08:05')]).toEqual(['19h', '17h30', '8h05']);
    expect(['9h', '9h30', '09:30', '9', ' 18 h '].map(horaLida)).toEqual(['09:00', '09:30', '09:30', '09:00', '18:00']);
    expect(['', 'cedo', '24h', '9h75', '9h3'].map(horaLida)).toEqual([null, null, null, null, null]);
  });

  it('o ano só aparece quando não é este', () => {
    expect(diaPorExtenso('2027-01-24', '2027-01-02')).toBe('Domingo, 24 de janeiro');
    expect(diaPorExtenso('2028-03-01', '2027-01-02')).toBe('Quarta, 1º de março de 2028');
    expect(periodoFalado('2027-01-20', '2027-01-22', '2027-01-02')).toBe('De 20 a 22 de janeiro');
    expect(periodoFalado('2027-07-30', '2027-08-02', '2027-01-02')).toBe('De 30 de julho a 2 de agosto');
  });

  it('junta dia e hora, e conta os dias entre datas', () => {
    expect(quandoEscrito({ inicio: '2027-03-13', fim: '2027-03-14', abre: '09:00', fecha: '18:00' }, '2027-01-02')).toBe('De 13 a 14 de março, 9h às 18h');
    expect(quandoEscrito({ inicio: '2027-03-13', fim: '2027-03-13' }, '2027-01-02')).toBe('Sábado, 13 de março');
    expect(diasEntre('2026-12-30', '2027-01-02')).toBe(3);
  });
});

describe('quanto falta', () => {
  it.each([
    ['2027-01-24', 'Começa hoje'], ['2027-01-23', 'Começa amanhã'], ['2027-01-20', 'Faltam quatro dias'], ['2026-12-31', 'Faltam 24 dias'],
    ['2026-08-24', 'Faltam cinco meses'], ['2027-01-25', 'Está acontecendo'], ['2027-02-01', 'Já aconteceu'],
  ])('em %s: %s', (hoje, frase) => {
    expect(quantoFalta({ inicio: '2027-01-24', fim: '2027-01-26' }, hoje)).toBe(frase);
  });
});

describe('há quanto tempo', () => {
  it('encurta conforme o aviso envelhece', () => {
    const agora = Date.parse('2027-01-20T15:00:00Z');
    expect(['2027-01-20T14:58:00Z', '2027-01-20T14:40:00Z', '2027-01-20T12:30:00Z', '2027-01-18T15:00:00Z', '2027-01-02T15:00:00Z'].map((iso) => haQuantoTempo(iso, agora)))
      .toEqual(['agora', '20 min', '2 h', 'seg', '2 de jan']);
  });
});
