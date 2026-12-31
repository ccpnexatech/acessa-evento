import { emOrdemDeUso, ingressoDaVez } from './eventoDaVez';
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

it('mostra primeiro o próximo ingresso, e deixa o que já foi para o fim', () => {
  const lista = [em('antigo', '2025-03-19'), em('recente', '2026-12-01'), em('cancelado', '2027-01-20', '2027-01-20', 'cancelado'), em('longe', '2027-05-23'), em('agora', '2027-01-09', '2027-01-11')];
  expect(emOrdemDeUso(lista, '2027-01-10').map((ingresso) => ingresso.id)).toEqual(['agora', 'longe', 'cancelado', 'recente', 'antigo']);
});
