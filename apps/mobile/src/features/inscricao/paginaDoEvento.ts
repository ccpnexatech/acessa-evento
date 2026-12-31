/**
 * Regras puras da página do evento: em que pé está a inscrição, o menor preço
 * à venda e a hora de cada destaque no fuso do evento. Sem React e sem I/O.
 */
import { reais } from '../../shared/formato';
import type { DetalheEvento } from './modelo';

/** O que a página oferece: ver o ingresso, se inscrever, ou só avisar por que não dá. */
export type SituacaoDaInscricao = 'inscrito' | 'aberta' | 'fechada' | 'esgotada' | 'cancelada';

export const situacaoDaInscricao = (evento: DetalheEvento, jaInscrito: boolean): SituacaoDaInscricao => {
  if (evento.situacao === 'cancelado') return 'cancelada';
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

/** O botão diz o preço antes de tocar; de graça também é dito. */
export const rotuloDeIr = (menorPreco: number | null): string => (menorPreco ? `Quero ir, ${reais(menorPreco)}` : 'Quero ir, é de graça');

export const NOME_DO_CAMINHO: Readonly<Record<string, string>> = { plano: 'Caminho plano', com_subidas: 'Tem subidas', terra: 'Caminho de terra' };

export function fraseDaIdade({ idadeMinima, menorComResponsavel }: Pick<DetalheEvento, 'idadeMinima' | 'menorComResponsavel'>): string | null {
  if (!idadeMinima) return null;
  return menorComResponsavel ? `A partir de ${idadeMinima} anos. Mais novo entra com responsável.` : `Só a partir de ${idadeMinima} anos.`;
}
