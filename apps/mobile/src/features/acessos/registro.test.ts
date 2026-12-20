import { ErroApi } from '../../shared/api/cliente';
import { PACOTE } from './fixtures';
import type { Credencial, Ponto } from './modelo';
import { comMeiaConferida, falhaDaConferencia, leituraParaFila } from './registro';

const [ponto] = PACOTE.pontos as [Ponto];
const [credencial] = PACOTE.credenciais as [Credencial];
const carimbo = { id: 'l1', feitoEm: '2027-03-01T12:00:00.000Z', metodo: 'qr' as const };

describe('registro do leitor', () => {
  it('liberada e barrada viram leitura; repetida e inválida, não', () => {
    expect(leituraParaFila({ tipo: 'liberado', credencial, meia: null }, ponto, carimbo)).toMatchObject({ id: 'l1', resultado: 'liberado', pontoId: ponto.id, credencialId: credencial.id });
    expect(leituraParaFila({ tipo: 'negado', credencial, motivo: 'credencial_revogada' }, ponto, carimbo)?.resultado).toBe('negado');
    expect(leituraParaFila({ tipo: 'repetido', credencial, anterior: { em: carimbo.feitoEm, onde: 'Portão 1' } }, ponto, carimbo)).toBeNull();
    expect(leituraParaFila({ tipo: 'invalido', motivo: 'formato' }, ponto, carimbo)).toBeNull();
  });

  it('só a liberação à mão marca o documento conferido', () => {
    expect(leituraParaFila({ tipo: 'liberado', credencial, meia: null }, ponto, { ...carimbo, metodo: 'manual' })?.documentoConferido).toBe(true);
    expect(leituraParaFila({ tipo: 'liberado', credencial, meia: null }, ponto, carimbo)?.documentoConferido).toBeUndefined();
  });

  it('marca a meia conferida sem mexer nas outras', () => {
    const [meia] = PACOTE.meias;
    expect(comMeiaConferida(PACOTE, meia?.id ?? '', 'confirmada').meias[0]?.resultado).toBe('confirmada');
  });

  it('sem internet, pede para anotar a conferência', () => {
    expect(falhaDaConferencia(new ErroApi(0, 'sem_conexao', 'Sem internet.'))).toMatch(/^Sem internet/);
    expect(falhaDaConferencia(new Error('Recusada.'))).toBe('Recusada.');
  });
});
