/** Os eventos de quem organiza e as pessoas que vão. Regras puras (feature 13). */
import type { SituacaoDoEvento } from '../../shared/evento/bilhete';
import { reaisCurto } from '../../shared/formato';

export interface MeuEvento {
  readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string; readonly local: string;
  readonly publicado: boolean; readonly demonstracao: boolean; readonly papeis: readonly string[];
  readonly tipo?: string; readonly arte?: string | null; readonly situacao?: SituacaoDoEvento; readonly emConferencia?: boolean;
  readonly abre?: string | null; readonly fecha?: string | null; readonly semDia?: boolean; readonly semLugar?: boolean;
  readonly confirmados?: number; readonly vagas?: number;
}
/** O que as telas de cuidar precisam do evento aberto. */
export type EventoCuidado = Pick<MeuEvento, 'slug' | 'nome' | 'inicio' | 'fim' | 'arte' | 'tipo' | 'confirmados'>;

export interface PessoaDoEvento {
  readonly id: string; readonly nome: string; readonly tipo: string; readonly valorCentavos: number;
  readonly compradoEm: string; readonly entrou: boolean; readonly devolvido: boolean;
}

/** A API manda isto quando não há limite de vagas. */
const SEM_LIMITE = 1_000_000;
export const ABAS = [{ valor: 'abertos', rotulo: 'Abertos' }, { valor: 'rascunhos', rotulo: 'Rascunhos' }, { valor: 'foram', rotulo: 'Já foram' }] as const;
export type Aba = (typeof ABAS)[number]['valor'];

export function abaDo({ situacao, publicado, fim }: MeuEvento, hoje: string): Aba {
  if (situacao === 'cancelado' || (publicado && fim < hoje)) return 'foram';
  return publicado ? 'abertos' : 'rascunhos';
}

const faltaNo = ({ semDia, semLugar, vagas }: MeuEvento): string => (semDia ? 'Falta o dia' : semLugar ? 'Falta o lugar' : vagas ? 'Pronto para abrir' : 'Falta o preço');

/** As duas frases embaixo do ingresso: quantas pessoas vão e quantas cabem, ou o que falta no rascunho. */
export function frasesDo(evento: MeuEvento, hoje: string): readonly [string, string] {
  const { confirmados = 0, vagas = 0, situacao, emConferencia } = evento;
  const aba = abaDo(evento, hoje);
  if (situacao === 'cancelado') return ['Cancelado', ''];
  if (aba === 'rascunhos') return emConferencia ? ['Estamos conferindo', 'Abre em breve'] : ['Só você vê', faltaNo(evento)];
  const pessoas = confirmados === 1 ? '1 pessoa' : `${confirmados.toLocaleString('pt-BR')} pessoas`;
  if (aba === 'foram') return [`${pessoas} ${confirmados === 1 ? 'foi' : 'foram'}`, ''];
  const cabem = vagas >= SEM_LIMITE ? '' : vagas > confirmados ? `Cabem mais ${(vagas - confirmados).toLocaleString('pt-BR')}` : 'Lotou';
  return [confirmados ? `${pessoas} ${confirmados === 1 ? 'vai' : 'vão'}` : 'Ninguém ainda', cabem];
}
export const parteCheia = ({ confirmados = 0, vagas = 0 }: MeuEvento): number => (vagas && vagas < SEM_LIMITE ? Math.min(100, Math.round((confirmados / vagas) * 100)) : 0);

export const podeConduzir = ({ papeis }: Pick<MeuEvento, 'papeis'>): boolean => papeis.some((papel) => papel === 'dono' || papel === 'admin');
export const precoDa = ({ valorCentavos }: PessoaDoEvento): string => (valorCentavos ? reaisCurto(valorCentavos) : 'de graça');
/** Como a lista se divide: por tipo de ingresso, e quem devolveu à parte. */
export const grupoDa = ({ devolvido, tipo }: PessoaDoEvento): string => (devolvido ? 'Devolvidos' : tipo);
