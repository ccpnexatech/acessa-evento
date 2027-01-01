import { precoDoCartao, rotuloDoCartao } from './cartaoDoEvento';
import { EVENTO } from './fixtures';

describe('cartão do evento', () => {
  it('o rótulo começa pelo nome e diz a situação', () => {
    expect(rotuloDoCartao(EVENTO, '2000-01-01').startsWith(EVENTO.nome)).toBe(true);
    expect(rotuloDoCartao({ ...EVENTO, situacao: 'adiado', esgotado: true }, '2000-01-01')).toMatch(/Mudou de dia\. Esgotado/);
  });

  it('diz se a pessoa vai, se esgotou ou quanto custa', () => {
    expect(precoDoCartao(EVENTO, true)).toBe('Você vai');
    expect(precoDoCartao({ ...EVENTO, esgotado: true }, false)).toBe('Esgotado');
    expect(precoDoCartao({ ...EVENTO, inscricoesAbertas: false }, false)).toBe('Inscrições fechadas');
    expect(precoDoCartao({ ...EVENTO, menorPrecoCentavos: 4000 }, false)).toMatch(/^R\$\s40$/);
    expect(precoDoCartao({ ...EVENTO, menorPrecoCentavos: 0 }, false)).toBe('De graça');
  });
});
