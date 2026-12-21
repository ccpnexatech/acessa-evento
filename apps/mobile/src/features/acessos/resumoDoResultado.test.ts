import { resumoDoResultado } from './resumoDoResultado';
import type { Credencial } from './modelo';

const CREDENCIAL: Credencial = {
  id: 'c1', ingressoId: null, nome: 'Pessoa de Teste', categoria: 'congressista', tipo: 'Inteira', recursos: [], revogada: false, entrada: null,
};
const AGORA = Date.parse('2027-03-01T15:00:00Z');

describe('resumoDoResultado', () => {
  it('liberado: verde, nome e categoria, anúncio completo', () => {
    const resumo = resumoDoResultado({ tipo: 'liberado', credencial: CREDENCIAL, meia: null }, AGORA);
    expect(resumo).toMatchObject({ tom: 'sucesso', titulo: 'Pode entrar', acao: 'Ler o próximo', linhas: [] });
    expect(resumo.anuncio).toContain('Pessoa de Teste');
  });

  it('repetido: âmbar e diz quando e onde foi a primeira entrada', () => {
    const resumo = resumoDoResultado({ tipo: 'repetido', credencial: CREDENCIAL, anterior: { em: '2027-03-01T12:00:00Z', onde: 'Portão 1' } }, AGORA);
    expect(resumo.tom).toBe('aviso');
    expect(resumo.titulo).toBe('Já entrou hoje');
    expect(resumo.linhas[0]).toMatch(/em Portão 1\.$/);
  });

  it('inválido: vermelho, sem pessoa, e o botão pede para tentar de novo', () => {
    const resumo = resumoDoResultado({ tipo: 'invalido', motivo: 'vencido' }, AGORA);
    expect(resumo).toMatchObject({ tom: 'erro', titulo: 'QR vencido', credencial: null, categoria: null, acao: 'Tentar de novo' });
  });
});
