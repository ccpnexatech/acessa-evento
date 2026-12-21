import { PORTAL, PORTAL_PRONTO } from './fixtures';
import { contratoAtual, linhaDaMarca, linhasDaMontagem, linhasDoEstande, linhasDoNivel, podeAssinar, textoDasCredenciais, tituloDoNivel } from './portal';

const estande = { id: 'e1', codigo: 'A1', situacao: 'reservado', reservadoAte: '2027-02-12T15:00:00Z', valorCentavos: 600000, tipo: 'Linha 3x3' };
const contrato = { id: 'k1', situacao: 'enviado', via: 'aceite_no_app', valorCentavos: 3600000, corpo: 'Contrato.' };

describe('espaço do expositor', () => {
  it('sem estande vendido, explica como o nível é calculado e quanto falta', () => {
    expect(tituloDoNivel(PORTAL.resumo)).toBe('Ainda sem nível');
    expect(linhasDoNivel(PORTAL.resumo)[0]).toMatch(/calculado pelos estandes vendidos/);
    expect(linhasDoNivel(PORTAL.resumo)[1]).toMatch(/para o nível Prata\.$/);
  });

  it('com estandes vendidos, mostra quantidade, área e investimento', () => {
    expect(tituloDoNivel(PORTAL_PRONTO.resumo)).toBe('Nível Ouro');
    expect(linhasDoNivel(PORTAL_PRONTO.resumo)).toEqual([expect.stringMatching(/^2 estandes vendidos, 45 m²/), null]);
  });

  it('estande reservado avisa até quando a reserva vale', () => {
    const [, situacao, reserva] = linhasDoEstande(estande);
    expect(situacao).toBe('Reservado para você');
    expect(reserva).toMatch(/^Reserva vale até 12 de fev/);
  });

  it('o contrato à espera de assinatura vem antes do assinado', () => {
    const contratos = [{ ...contrato, id: 'velho', situacao: 'assinado' }, contrato];
    expect(contratoAtual(contratos)?.id).toBe('k1');
    expect(contratoAtual([])).toBeNull();
  });

  it('só o responsável assina, e só o aceite dentro do app', () => {
    expect(podeAssinar(contrato, true)).toBe(true);
    expect(podeAssinar(contrato, false)).toBe(false);
    expect(podeAssinar({ ...contrato, via: 'fora_do_app' }, true)).toBe(false);
  });

  it('conta as credenciais usadas sobre o direito', () => {
    expect(textoDasCredenciais(PORTAL)).toMatch(/liberadas quando o contrato for assinado/);
    expect(textoDasCredenciais(PORTAL_PRONTO)).toBe('15 credenciais, 1 usada.');
  });

  it('montagem e marca por extenso', () => {
    expect(linhasDaMontagem(PORTAL.montagem)).toEqual(['Montadora própria: recusada.', 'Observação da organização: Altura acima de 4 m']);
    expect(linhasDaMontagem(null)[0]).toBe('Ainda não informada.');
    expect(linhaDaMarca(PORTAL_PRONTO.perfil)).toBe('Xis Med · publicada');
  });
});
