import { INGRESSO } from './fixtures';
import { diaDaChegada, momentoInicial, tituloDaChegada } from './momento';

const evento = { ...INGRESSO.evento, inicio: '2027-01-24', fim: '2027-01-24', abre: '08:00', fecha: '18:00' };
const em = (hora: string) => new Date(`2027-01-24T${hora}:00-03:00`);

describe('momento do dia do evento', () => {
  it('antes da hora mostra o caminho; perto dela, o código; depois de entrar, o que acontece agora', () => {
    expect(momentoInicial({ evento, checkin: null }, '2027-01-23', em('08:00'))).toBe('chegar');
    expect(momentoInicial({ evento, checkin: null }, '2027-01-24', em('00:10'))).toBe('chegar');
    expect(momentoInicial({ evento, checkin: null }, '2027-01-24', em('07:10'))).toBe('entrar');
    expect(momentoInicial({ evento, checkin: { em: '2027-01-24T11:10:00Z', portao: 'B' } }, '2027-01-24', em('09:00'))).toBe('agora');
  });

  it('diz quando abre e até que horas vai', () => {
    expect(tituloDaChegada(evento, '2027-01-24')).toBe('Abre às 8h');
    expect(tituloDaChegada({ ...evento, abre: null }, '2027-01-24')).toBe('É hoje');
    expect(diaDaChegada(evento, '2027-01-24')).toBe('Hoje, até as 18h');
    expect(diaDaChegada(evento, '2027-01-02')).toBe('Domingo, 24 de janeiro');
  });
});
