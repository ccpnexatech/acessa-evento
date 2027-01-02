/** O dinheiro do evento: quanto entrou, a taxa e quem paga por ela. Regras puras. */
import { reaisCurto } from '../../shared/formato';
import type { TipoDeIngresso } from './modelo';

const TAXA = 0.1;
export const QUEM_PAGA = [{ nome: 'Quem compra', dica: 'O preço final já aparece com a taxa' }, { nome: 'Você', dica: 'A taxa sai do que você recebe' }] as const;

/** `vocePaga` tira a taxa do que entra; senão ela vai por cima do preço. */
export function contasDoEvento(tipos: readonly TipoDeIngresso[], vocePaga: boolean) {
  const preco = Math.max(0, ...tipos.map(({ precoCentavos }) => precoCentavos));
  const vendido = tipos.reduce((soma, { precoCentavos, ocupadas }) => soma + precoCentavos * ocupadas, 0);
  const comTaxa = (valor: number) => reaisCurto(Math.round(valor));
  return { cobra: preco > 0, preco: comTaxa(preco), total: comTaxa(vendido * (vocePaga ? 1 - TAXA : 1)), paga: comTaxa(preco * (vocePaga ? 1 : 1 + TAXA)), recebe: comTaxa(preco * (vocePaga ? 1 - TAXA : 1)) };
}
