import { agruparPorMes } from './agrupamentoPorMes';
import { EVENTO, OUTRO } from './fixtures';

it('separa os eventos pelo mês em que começam, com o nome do mês por extenso', () => {
  const terceiro = { ...EVENTO, id: 'e3', slug: 'oficina', inicio: '2026-07-20', fim: '2026-07-20' };
  const grupos = agruparPorMes([EVENTO, OUTRO, terceiro]);
  expect(grupos.map((grupo) => grupo.titulo)).toEqual(['Julho de 2026', 'Agosto de 2026']);
  expect(grupos[0]?.eventos.map((evento) => evento.slug)).toEqual(['cocal-2026', 'oficina']);
  expect(grupos[1]?.chave).toBe('2026-08');
});

it('sem eventos, não há grupo', () => {
  expect(agruparPorMes([])).toEqual([]);
});
