/** O que a pessoa precisa saber antes de devolver o ingresso. */
import { periodo, reais } from '../../shared/formato';
import type { Relacao } from '../../shared/participacao/api';

export function consequencias(ingresso: Relacao['ingresso']): string[] {
  if (!ingresso) return ['Você não tem ingresso para este evento.'];
  if (!ingresso.desistirAte) return ['Este ingresso já foi usado na entrada, então não dá mais para devolver.'];
  const dinheiro = ingresso.valorCentavos ? [`Você recebe ${reais(ingresso.valorCentavos)} de volta.`] : [];
  return [
    'Você devolve o ingresso e a vaga passa para a próxima pessoa.',
    ...dinheiro,
    `Dá para devolver até ${periodo(ingresso.desistirAte, ingresso.desistirAte)}.`,
  ];
}
