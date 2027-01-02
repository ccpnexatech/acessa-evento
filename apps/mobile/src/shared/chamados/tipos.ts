/** O que se sabe de um chamado, dos dois lados: de quem pede ajuda e da equipe (ADR 0061). */
import type { Ajuda } from '../vitrine/vocabulario';

export interface Mensagem { readonly id: string; readonly daEquipe: boolean; readonly texto: string; readonly criadaEm: string }

export interface MeuChamado { readonly id: string; readonly lugar: string | null; readonly situacao: 'esperando' | 'a_caminho'; readonly quemVai: string | null }

export interface SituacaoDoChamado { readonly lugares: readonly string[]; readonly chamado: MeuChamado | null; readonly mensagens: readonly Mensagem[] }

export interface ChamadoDaEquipe {
  readonly id: string;
  readonly nome: string;
  readonly lugar: string | null;
  readonly ajudas: readonly Ajuda[];
  readonly situacao: 'esperando' | 'a_caminho';
  /** Sou eu que estou indo. */
  readonly souEu: boolean;
  readonly quemVai: string | null;
  readonly desde: string;
  readonly mensagem: string | null;
}

export const SEM_CHAMADO: SituacaoDoChamado = { lugares: [], chamado: null, mensagens: [] };
export const OUTRO_LUGAR = 'Outro lugar';

const DE_NA = ['sala', 'entrada', 'portaria', 'área', 'tenda', 'quadra', 'praça', 'recepção', 'bilheteria', 'biblioteca', 'arena', 'saída'];
const DE_NO = ['portão', 'auditório', 'salão', 'palco', 'hall', 'pátio', 'ginásio', 'laboratório', 'estande', 'espaço', 'balcão', 'teatro', 'jardim', 'banheiro'];

/** "na" ou "no" antes do nome do lugar; nulo quando a pessoa escreveu do jeito dela ("perto da fonte"). */
export function naOuNo(lugar: string): 'na' | 'no' | null {
  const [primeira = ''] = lugar.toLocaleLowerCase('pt-BR').split(' ');
  return DE_NA.includes(primeira) ? 'na' : DE_NO.includes(primeira) ? 'no' : null;
}

/** "na Sala 2", "no Portão B"; em outro lugar, "onde você está". */
export const emQueLugar = (lugar: string): string => (naOuNo(lugar) ? `${naOuNo(lugar)} ${lugar}` : 'onde você está');
