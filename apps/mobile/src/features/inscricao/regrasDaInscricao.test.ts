import { ErroApi } from '../../shared/api/cliente';
import { desfechoDaFalha } from './desfechoDaFalha';
import { contagemDeRecursos, erroDoPasso, passosDe, pedidoDeInscricao } from './regrasDaInscricao';
import type { TipoIngresso } from './modelo';

const INTEIRA: TipoIngresso = { id: 't1', nome: 'Inteira', descricao: null, precoCentavos: 5000, esgotado: false };
const MEIA: TipoIngresso = { ...INTEIRA, id: 't2', nome: 'Meia', modalidade: 'meia' };

describe('regras da inscrição', () => {
  it('pede o tipo e, na meia, o motivo', () => {
    const passos = (tipo: TipoIngresso | null) => passosDe(tipo).map(({ id }) => id);
    expect(passos(INTEIRA)).toEqual(['ingresso', 'acessibilidade', 'pagamento']);
    expect(passos(MEIA)).toEqual(['ingresso', 'motivo', 'acessibilidade', 'pagamento']);
    expect(passos({ ...MEIA, precoCentavos: 0 })).toEqual(['ingresso', 'motivo', 'acessibilidade']);
    expect(erroDoPasso('ingresso', { tipo: null, motivo: null })).toMatch(/tipo de ingresso/);
    expect(erroDoPasso('motivo', { tipo: MEIA, motivo: null })).toMatch(/meia-entrada/);
    expect(erroDoPasso('motivo', { tipo: MEIA, motivo: 'estudante' })).toBeNull();
  });

  it('monta o pedido só com o que vale: motivo na meia, número limpo no cartão', () => {
    expect(pedidoDeInscricao({ tipo: INTEIRA, motivo: 'estudante', recursos: [], metodo: 'pix', cartao: '' })).toEqual({ tipoIngressoId: 't1', recursos: [], metodo: 'pix' });
    expect(pedidoDeInscricao({ tipo: MEIA, motivo: 'estudante', recursos: ['libras'], metodo: 'cartao', cartao: '4242 4242' }))
      .toEqual({ tipoIngressoId: 't2', recursos: ['libras'], metodo: 'cartao', motivoMeia: 'estudante', cartao: { numero: '42424242' } });
  });

  it('sem internet guarda a chave; esgotado libera a escolha do tipo', () => {
    expect(desfechoDaFalha(new ErroApi(0, 'sem_rede', 'x'))).toMatchObject({ guardarChave: true, esgotou: false });
    expect(desfechoDaFalha(new ErroApi(409, 'esgotado', 'Esgotou.'))).toEqual({ mensagem: 'Esgotou.', guardarChave: false, esgotou: true });
    expect(desfechoDaFalha(new Error('?')).mensagem).toBe('Algo deu errado. Tente de novo.');
  });

  it('conta os recursos pedidos por extenso', () => {
    expect(contagemDeRecursos(1)).toBe('1 recurso de acessibilidade pedido');
    expect(contagemDeRecursos(2)).toBe('2 recursos de acessibilidade pedidos');
  });
});
