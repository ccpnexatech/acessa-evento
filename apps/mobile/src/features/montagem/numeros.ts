/** Os números do evento em frases: quantas pessoas vão, em que ritmo e quanto entrou. Regras puras. */
import { diaDaSemana, diaEMes, diasEntre } from '../../shared/evento/datas';
import { reaisCurto } from '../../shared/formato';
import { SEM_LIMITE } from './ingresso';
import type { TipoDeIngresso } from './modelo';

export interface Semana {
  readonly dias: readonly { readonly dia: string; readonly novos: number }[];
  /** Nulo quando o grupo é pequeno demais para aparecer. */
  readonly recursos: readonly { readonly recurso: string; readonly quantidade: number | null }[];
  readonly opinioes: readonly { readonly nota: number; readonly texto: string | null }[];
}

const pessoas = (total: number): string => `${total} ${total === 1 ? 'pessoa' : 'pessoas'}`;
export const comLimite = (vagas: number): number => (vagas >= SEM_LIMITE ? 0 : vagas);

/** Quantas pessoas iam no fim daquele dia: o total de hoje menos quem chegou depois. */
export const pessoasAte = ({ dias }: Semana, dia: string, total: number): number =>
  total - dias.filter((outro) => outro.dia > dia).reduce((soma, { novos }) => soma + novos, 0);

/** A frase embaixo do número. */
export function fraseDoNumero(total: number, vagas: number, escolhido?: { readonly dia: string; readonly novos: number }): string {
  if (!total && !escolhido) return 'pessoas, por enquanto';
  if (escolhido) return `até ${diaDaSemana(escolhido.dia)}, ${escolhido.novos} no dia`;
  const cabem = comLimite(vagas) ? (vagas > total ? ` Cabem mais ${(vagas - total).toLocaleString('pt-BR')}` : ' Lotou') : '';
  return `${total === 1 ? 'pessoa vai.' : 'pessoas vão.'}${cabem}`;
}

/** Quem deu nota sem escrever: quantas pessoas e a nota do meio. */
export function semComentario(opinioes: Semana['opinioes']): string | null {
  const caladas = opinioes.filter(({ texto }) => !texto);
  if (!caladas.length) return null;
  const media = caladas.reduce((soma, { nota }) => soma + nota, 0) / caladas.length;
  return `${caladas.length === 1 ? 'Mais 1 pessoa deu nota' : `Mais ${caladas.length} pessoas deram nota`} sem comentar: ${media.toFixed(1).replace('.', ',')} de 5${caladas.length === 1 ? '' : ', em média'}.`;
}

export const depoisDoEvento = (total: number): string => (total === 1 ? 'pessoa pegou ingresso' : 'pessoas pegaram ingresso');

/** O que a semana diz: se lota e quando, ou só quantas pessoas chegaram. */
export function ritmoDaSemana({ dias }: Semana, total: number, vagas: number, hoje: string): string {
  const novos = dias.reduce((soma, dia) => soma + dia.novos, 0);
  const faltam = vagas - total;
  if (!total) return 'Mande o endereço para as primeiras pessoas.';
  if (comLimite(vagas) && faltam <= 0) return 'Todos os lugares têm dono.';
  const diasAteLotar = comLimite(vagas) && novos ? Math.ceil(faltam / (novos / 7)) : Infinity;
  if (diasAteLotar >= 30) return `Nesta semana ${novos === 1 ? 'chegou 1 pessoa' : `chegaram ${pessoas(novos)}`}.`;
  const lota = new Date(Date.parse(`${hoje}T12:00:00Z`) + diasAteLotar * 86_400_000).toISOString().slice(0, 10);
  const fimDeSemana = [0, 6].includes(new Date(`${lota}T12:00:00Z`).getUTCDay());
  return `No ritmo desta semana, lota ${diasEntre(hoje, lota) < 7 ? `${fimDeSemana ? 'no' : 'na'} ${diaDaSemana(lota)}` : `em ${diaEMes(lota, hoje)}`}.`;
}

export function dinheiroDo(tipos: readonly TipoDeIngresso[]): { total: string; detalhe: string } {
  if (!tipos.some(({ precoCentavos }) => precoCentavos)) return { total: 'De graça', detalhe: 'Este evento não cobra entrada' };
  const partes = tipos.filter(({ precoCentavos }) => precoCentavos).map(({ nome, ocupadas }) => `${ocupadas} ${nome.toLowerCase()}`);
  return { total: reaisCurto(tipos.reduce((soma, { precoCentavos, ocupadas }) => soma + precoCentavos * ocupadas, 0)), detalhe: partes.join(' e ') };
}

const NOMES: Readonly<Record<string, string>> = { libras: 'Libras', acesso_sem_degraus: 'Entrada sem degraus', audiodescricao: 'Audiodescrição', legenda: 'Legenda', acompanhante: 'Acompanhante' };
export const quemPrecisa = ({ recursos }: Semana): { nome: string; quantos: string }[] =>
  recursos.map(({ recurso, quantidade }) => ({ nome: NOMES[recurso] ?? recurso, quantos: quantidade === null ? 'menos de 5' : pessoas(quantidade) }));
