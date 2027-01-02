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

/** "na Sala 2", "no Portão B", "em Térreo"; em outro lugar, "onde você está". */
export function emQueLugar(lugar: string, outro = 'onde você está'): string {
  if (lugar === OUTRO_LUGAR) return outro;
  const [primeira = ''] = lugar.toLocaleLowerCase('pt-BR').split(' ');
  return `${/a$/.test(primeira) ? 'na' : /(o|ão|ório|hall)$/.test(primeira) ? 'no' : 'em'} ${lugar}`;
}
