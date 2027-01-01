import { avisoDaSituacao, bilheteDoEvento, canhotoDoEvento } from './bilhete';

describe('bilhete do evento', () => {
  it('mostra o dia, e no próprio dia diz "hoje" e até quando vai', () => {
    expect(canhotoDoEvento({ inicio: '2027-01-24', fim: '2027-01-25' }, '2027-01-02')).toEqual({ canhoto: '24', detalhe: 'de jan' });
    expect(canhotoDoEvento({ inicio: '2027-01-24', fim: '2027-01-24' }, '2027-01-24')).toEqual({ canhoto: 'hoje', detalhe: '' });
    expect(canhotoDoEvento({ inicio: '2027-01-24', fim: '2027-01-25' }, '2027-01-24').detalhe).toBe('até segunda');
  });

  it('encurta o endereço e só avisa quando algo mudou', () => {
    expect(bilheteDoEvento({ nome: 'Sarau', inicio: '2027-01-24', fim: '2027-01-24', local: 'Casa de Cultura, Juazeiro' }, '2027-01-01').onde).toBe('Casa de Cultura');
    expect([avisoDaSituacao(undefined), avisoDaSituacao('adiado'), avisoDaSituacao('cancelado')]).toEqual([null, 'Mudou de dia', 'Foi cancelado']);
  });
});
