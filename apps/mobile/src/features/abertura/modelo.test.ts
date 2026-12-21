import { alternarNaLista, anterior, contagem, progressoDoPasso, proximo, resumoDosInteresses } from './modelo';

describe('passos das boas-vindas', () => {
  it('anda em ordem, conta só os do meio e não passa das pontas', () => {
    expect(proximo('oi')).toBe('ver');
    expect(proximo('pedidos')).toBe('pronto');
    expect(proximo('pronto')).toBe('pronto');
    expect(anterior('ver')).toBe('oi');
    expect(anterior('oi')).toBe('oi');
    expect([contagem('oi'), contagem('ver'), contagem('pedidos'), contagem('pronto')]).toEqual([null, 'Passo 1 de 4', 'Passo 4 de 4', null]);
  });
});

describe('progresso, interesses e escolhas', () => {
  it('dá número e total só nos passos que contam', () => {
    expect(progressoDoPasso('ver')).toEqual({ numero: 1, total: 4 });
    expect(progressoDoPasso('oi')).toBeNull();
  });

  it('resume os interesses por extenso', () => {
    expect(resumoDosInteresses(0)).toBe('Interesses: nenhum por enquanto');
    expect(resumoDosInteresses(1)).toBe('Interesses: 1 escolhido');
    expect(resumoDosInteresses(3)).toBe('Interesses: 3 escolhidos');
  });

  it('liga sem repetir e desliga', () => {
    expect(alternarNaLista(['a'], 'a', true)).toEqual(['a']);
    expect(alternarNaLista(['a'], 'b', true)).toEqual(['a', 'b']);
    expect(alternarNaLista(['a', 'b'], 'a', false)).toEqual(['b']);
  });
});
