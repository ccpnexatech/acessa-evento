import { EVENTO, OUTRO } from './fixtures';
import { agruparPorDia, doTema } from './porDia';
import { contagemDeEventos } from './vitrine';

describe('lista de eventos', () => {
  it('conta por extenso', () => {
    expect(contagemDeEventos(1)).toBe('1 evento');
    expect(contagemDeEventos(3)).toBe('3 eventos');
  });

  it('separa por dia: o que já começou entra em Hoje, e o que acabou sai', () => {
    const acabou = { ...EVENTO, id: 'x', inicio: '2026-06-01', fim: '2026-06-02' };
    const grupos = agruparPorDia([OUTRO, acabou, EVENTO], '2026-07-02');
    expect(grupos.map(({ titulo, acima, numero }) => [titulo, acima, numero])).toEqual([['Hoje', 'hoje', '2'], ['Segunda, 10 de agosto', 'ago', '10']]);
  });

  it('o tema junta tipos parecidos', () => {
    expect(doTema([EVENTO, OUTRO], 'aprender')).toEqual([EVENTO]);
    expect(doTema([EVENTO, OUTRO], 'cultura')).toEqual([OUTRO]);
    expect(doTema([EVENTO, OUTRO], 'todos')).toHaveLength(2);
  });
});
