/**
 * Regras puras da página do evento: em que pé está a inscrição, o menor preço
 * à venda e a hora de cada destaque no fuso do evento. Sem React e sem I/O.
 */
import type { DetalheEvento } from './modelo';

/** O que a página oferece: ver o ingresso, se inscrever, ou só avisar por que não dá. */
export type SituacaoDaInscricao = 'inscrito' | 'aberta' | 'fechada' | 'esgotada';

export const situacaoDaInscricao = (evento: DetalheEvento, jaInscrito: boolean): SituacaoDaInscricao => {
  if (jaInscrito) return 'inscrito';
  if (!evento.inscricoesAbertas) return 'fechada';
  return evento.tipos.some((tipo) => !tipo.esgotado) ? 'aberta' : 'esgotada';
};

/** Menor preço entre os ingressos que ainda não esgotaram; null se nenhum está à venda. */
export const precoAPartirDe = (evento: DetalheEvento): number | null => {
  const precos = evento.tipos.filter((tipo) => !tipo.esgotado).map((tipo) => tipo.precoCentavos);
  return precos.length ? Math.min(...precos) : null;
};

/** "qua., 1 de jul., 09:00" no fuso do evento, não no do celular. */
export const horaDoDestaque = (iso: string, fuso: string): string =>
  new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

export const rotuloDaPessoa = (pessoa: { readonly nome: string; readonly cargo: string | null }): string => (pessoa.cargo ? `${pessoa.nome}, ${pessoa.cargo}` : pessoa.nome);
