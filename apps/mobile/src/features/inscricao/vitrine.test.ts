import { contagemDeEventos, secoesDaVitrine } from './vitrine';
import { EVENTO } from './fixtures';
import type { ResumoEvento } from './modelo';

const evento = (parcial: Partial<ResumoEvento>): ResumoEvento => ({ ...EVENTO, ...parcial });
const AGORA = evento({ id: 'a', slug: 'a', inicio: '2026-07-01', fim: '2026-07-03' });
const FUTURO_LIBRAS = evento({ id: 'b', slug: 'b', inicio: '2026-08-01', fim: '2026-08-01', recursosOferecidos: ['libras'], inscricoesAbertas: false });
const FUTURO = evento({ id: 'c', slug: 'c', inicio: '2026-09-01', fim: '2026-09-01', recursosOferecidos: [], tipo: 'curso' });

describe('vitrine', () => {
  it('conta por extenso', () => {
    expect(contagemDeEventos(1)).toBe('1 evento');
    expect(contagemDeEventos(3)).toBe('3 eventos');
  });

  it('sem filtro, separa destaque, para você e o resto', () => {
    const secoes = secoesDaVitrine([AGORA, FUTURO_LIBRAS, FUTURO], false, '2026-07-02', { recursos: ['libras'], tipos: [] });
    expect(secoes.destaque?.id).toBe('a');
    expect(secoes.paraVoce.map((item) => item.id)).toEqual(['b']);
    expect(secoes.resto.map((item) => item.id)).toEqual(['c']);
  });

  it('com filtro, tudo vai para a lista', () => {
    const secoes = secoesDaVitrine([AGORA, FUTURO], true, '2026-07-02', { recursos: ['libras'], tipos: [] });
    expect(secoes.destaque).toBeUndefined();
    expect(secoes.resto).toHaveLength(2);
  });
});
