import { alternarRecurso, atividadesDoDia, FILTRO_VAZIO, temFiltro } from './filtros';
import type { Atividade } from './modelo';

const atividade = (id: string, inicio: string, fim: string, extra: Partial<Atividade> = {}): Atividade => ({
  id, titulo: `Atividade ${id}`, resumo: null, inicio, fim, recursos: [], sala: null, palestrantes: [], ...extra,
});

const lista = [
  atividade('1', '2026-07-01T12:00:00Z', '2026-07-01T13:00:00Z', { recursos: ['libras'] }),
  atividade('2', '2026-07-01T15:00:00Z', '2026-07-01T16:00:00Z'),
  atividade('3', '2026-07-02T12:00:00Z', '2026-07-02T13:00:00Z', { recursos: ['libras'] }),
];

describe('filtros da agenda', () => {
  it('liga e desliga um recurso', () => {
    expect(alternarRecurso([], 'libras')).toEqual(['libras']);
    expect(alternarRecurso(['libras', 'legenda'], 'libras')).toEqual(['legenda']);
  });

  it('sabe quando há algum filtro ligado', () => {
    expect(temFiltro(FILTRO_VAZIO)).toBe(false);
    expect(temFiltro({ ...FILTRO_VAZIO, busca: 'abertura' })).toBe(true);
    expect(temFiltro({ ...FILTRO_VAZIO, soFavoritas: true })).toBe(true);
  });

  it('mostra só o dia escolhido, com o filtro aplicado', () => {
    const consulta = { dia: '2026-07-01', fuso: 'America/Fortaleza', favoritas: new Set<string>() };
    expect(atividadesDoDia(lista, { ...consulta, filtro: FILTRO_VAZIO }).map((item) => item.id)).toEqual(['1', '2']);
    expect(atividadesDoDia(lista, { ...consulta, filtro: { ...FILTRO_VAZIO, recursos: ['libras'] } }).map((item) => item.id)).toEqual(['1']);
  });
});
