import { cofreEmMemoria } from '../armazenamento/cofre';
import { combina, gravarInteresses, lerInteresses } from './interesses';

describe('interesses', () => {
  it('grava e lê, descartando o que não conhece', async () => {
    const cofre = cofreEmMemoria();
    expect(await lerInteresses(cofre)).toEqual({ recursos: [], tipos: [] });
    await gravarInteresses(cofre, { recursos: ['libras'], tipos: ['show'] });
    expect(await lerInteresses(cofre)).toEqual({ recursos: ['libras'], tipos: ['show'] });
    await cofre.gravar('interesses', JSON.stringify({ recursos: ['libras', 'telepatia', 3], tipos: 'show' }));
    expect(await lerInteresses(cofre)).toEqual({ recursos: ['libras'], tipos: [] });
  });

  it('combina por recurso oferecido ou por categoria', () => {
    const interesses = { recursos: ['libras'] as const, tipos: ['curso'] as const };
    expect(combina({ recursosOferecidos: ['libras'], tipo: 'show' }, interesses)).toBe(true);
    expect(combina({ recursosOferecidos: [], tipo: 'curso' }, interesses)).toBe(true);
    expect(combina({ recursosOferecidos: ['legenda'], tipo: 'show' }, interesses)).toBe(false);
    expect(combina({ recursosOferecidos: [] }, { recursos: [], tipos: [] })).toBe(false);
  });
});
