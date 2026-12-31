import { resumoDoResultado } from './resumoDoResultado';
import type { Participante } from './modelo';

const PESSOA: Participante = { ingressoId: 'i1', nome: 'Pessoa de Teste', tipo: 'Inteira', recursos: [], checkin: null };
const AGORA = Date.parse('2026-07-01T15:00:00Z');

describe('resumoDoResultado do credenciamento', () => {
  it('válido com a pessoa na lista: verde e sem avisos', () => {
    expect(resumoDoResultado({ tipo: 'valido', ingressoId: 'i1', participante: PESSOA }, AGORA)).toMatchObject({ tom: 'sucesso', titulo: 'Pode entrar', linhas: [] });
  });

  it('válido fora da lista do aparelho: avisa para atualizar', () => {
    expect(resumoDoResultado({ tipo: 'valido', ingressoId: 'i9', participante: null }, AGORA).linhas[0]).toMatch(/Atualize a lista/);
  });

  it('repetido: âmbar, com hora e portão do primeiro check-in', () => {
    const resumo = resumoDoResultado({ tipo: 'repetido', ingressoId: 'i1', participante: PESSOA, anterior: { em: '2026-07-01T12:00:00Z', portao: 'Portão 2' } }, AGORA);
    expect(resumo).toMatchObject({ tom: 'aviso', titulo: 'Já entrou hoje' });
    expect(resumo.linhas[0]).toMatch(/Entrada: Portão 2\.$/);
  });

  it('inválido: vermelho, explica o motivo e pede para tentar de novo', () => {
    expect(resumoDoResultado({ tipo: 'invalido', motivo: 'vencido' }, AGORA)).toMatchObject({ tom: 'erro', acao: 'Tentar de novo', linhas: ['Este ingresso está fora da validade.', expect.any(String)] });
  });
});
