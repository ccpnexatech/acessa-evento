import { semAcento } from './texto';

describe('semAcento', () => {
  it('tira acento e põe em minúsculas para a busca achar do mesmo jeito', () => {
    expect(semAcento('Ceará Forró ÁRVORE')).toBe('ceara forro arvore');
  });
});
