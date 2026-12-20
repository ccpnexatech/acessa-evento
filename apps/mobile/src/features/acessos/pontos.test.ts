import { descricaoDoPonto, resumoDaLista } from './pontos';
import type { Ponto } from './modelo';

const ZONAS = [{ id: 'z1', nome: 'Palco', aberta: false }];
const ponto = (parcial: Partial<Ponto>): Ponto => ({ id: 'p1', nome: 'Portão', zonaId: null, tipo: 'portao', modo: 'entrada_unica', ...parcial });

describe('pontos de leitura', () => {
  it('diz onde o ponto fica e como conta a passagem', () => {
    expect(descricaoDoPonto(ponto({}), ZONAS)).toBe('Entrada do evento · vale a primeira entrada');
    expect(descricaoDoPonto(ponto({ zonaId: 'z1', modo: 'passagem_livre' }), ZONAS)).toBe('Palco · conta toda passagem');
    expect(descricaoDoPonto(ponto({ zonaId: 'sumiu' }), ZONAS)).toMatch(/^Área/);
  });

  it('resume a lista baixada com quantas credenciais e a hora', () => {
    expect(resumoDaLista({ credenciais: [], geradoEm: '2027-03-01T12:05:00Z' })).toMatch(/^Lista com 0 credenciais, baixada às \d{2}:\d{2}\.$/);
  });
});
