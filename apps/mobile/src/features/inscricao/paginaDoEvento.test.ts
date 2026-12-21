import { EVENTO, OUTRO } from './fixtures';
import { horaDoDestaque, precoAPartirDe, rotuloDaPessoa, situacaoDaInscricao } from './paginaDoEvento';

describe('página do evento', () => {
  it('diz em que pé está a inscrição', () => {
    expect(situacaoDaInscricao(EVENTO, true)).toBe('inscrito');
    expect(situacaoDaInscricao(EVENTO, false)).toBe('aberta');
    expect(situacaoDaInscricao(OUTRO, false)).toBe('fechada');
    const esgotado = { ...EVENTO, tipos: EVENTO.tipos.map((tipo) => ({ ...tipo, esgotado: true })) };
    expect(situacaoDaInscricao(esgotado, false)).toBe('esgotada');
  });

  it('o preço "a partir de" ignora o ingresso esgotado', () => {
    expect(precoAPartirDe(EVENTO)).toBe(45000);
    expect(precoAPartirDe({ ...EVENTO, tipos: [] })).toBeNull();
  });

  it('a hora do destaque segue o fuso do evento', () => {
    expect(horaDoDestaque('2026-07-01T12:00:00Z', 'America/Fortaleza')).toMatch(/09:00/);
  });

  it('a pessoa da mesa é lida com o cargo, quando há', () => {
    expect(rotuloDaPessoa({ nome: 'Rita Lima', cargo: 'Coordenação geral' })).toBe('Rita Lima, Coordenação geral');
    expect(rotuloDaPessoa({ nome: 'João Sá', cargo: null })).toBe('João Sá');
  });
});
