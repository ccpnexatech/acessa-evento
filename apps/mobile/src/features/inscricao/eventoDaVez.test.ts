import { ingressoDaVez } from './eventoDaVez';
import { INGRESSO } from './fixtures';

const em = (id: string, inicio: string, fim = inicio, situacao: 'confirmado' | 'cancelado' = 'confirmado') => ({ ...INGRESSO, id, evento: { ...INGRESSO.evento, inicio, fim, situacao } });

describe('ingressoDaVez', () => {
  it('escolhe o que acontece hoje, depois o próximo, e pula o que acabou ou foi cancelado', () => {
    const lista = [em('longe', '2027-03-01'), em('foi', '2027-01-01'), em('agora', '2027-01-09', '2027-01-11'), em('cancelado', '2027-01-10', '2027-01-10', 'cancelado')];
    expect(ingressoDaVez(lista, '2027-01-10')?.id).toBe('agora');
    expect(ingressoDaVez(lista, '2027-01-20')?.id).toBe('longe');
    expect(ingressoDaVez(lista, '2027-04-01')).toBeUndefined();
  });
});
