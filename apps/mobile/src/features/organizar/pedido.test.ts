import { RASCUNHO_VAZIO } from './modelo';
import type { RascunhoEvento } from './modelo';
import { mensagemDaFalhaAoCriar, novoEvento, semErros } from './pedido';

const rascunho: RascunhoEvento = {
  ...RASCUNHO_VAZIO, nome: '  Feira do Livro  ', tipo: 'feira', inicio: '10/03/2027', fim: '12/03/2027', local: ' Centro ',
};

describe('pedido de "Montar meu evento"', () => {
  it('monta o evento com datas ISO, endereço pelo nome; sem último dia, é de um dia só', () => {
    expect(novoEvento(rascunho)).toEqual({
      nome: 'Feira do Livro', slug: expect.stringMatching(/^feira-do-livro/), inicio: '2027-03-10', fim: '2027-03-12', local: 'Centro', tipo: 'feira', termos: [],
    });
    expect(novoEvento({ ...rascunho, fim: '' })?.fim).toBe('2027-03-10');
  });

  it('sem data válida ou sem tipo, não há evento a criar', () => {
    expect(novoEvento({ ...rascunho, inicio: '31/02' })).toBeNull();
    expect(novoEvento({ ...rascunho, tipo: null })).toBeNull();
  });

  it('a falha sem mensagem vira um pedido para conferir a internet', () => {
    expect(mensagemDaFalhaAoCriar(new Error('Endereço em uso.'))).toBe('Endereço em uso.');
    expect(mensagemDaFalhaAoCriar('x')).toMatch(/Confira a internet/);
  });

  it('sabe quando não há erro nenhum', () => {
    expect(semErros({})).toBe(true);
    expect(semErros({ nome: 'Diga o nome.' })).toBe(false);
  });
});
