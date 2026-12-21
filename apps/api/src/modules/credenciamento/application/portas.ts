/** O que o credenciamento pede ao banco e à auditoria, e o pacote offline que a equipe baixa. */
import type { CheckinEnviado, EventoEquipe, Participante, Situacao } from '../domain/credenciamento.ts';

export interface RepositorioCredenciamento {
  evento(pessoaId: string, slug: string): Promise<EventoEquipe | null>;
  eDaEquipe(pessoaId: string, eventoId: string): Promise<boolean>;
  eventosDaEquipe(pessoaId: string): Promise<EventoEquipe[]>;
  participantes(pessoaId: string, eventoId: string): Promise<Participante[]>;
  /** Grava o que ainda não existe e devolve a situação de cada check-in enviado (ignora ingresso de outro evento). */
  registrar(pessoaId: string, eventoId: string, checkins: readonly CheckinEnviado[]): Promise<{ novos: string[]; situacao: Map<string, Situacao> }>;
}

export interface AuditoriaCredenciamento {
  registrar(registro: { atorId: string | null; acao: string; dados?: Record<string, unknown> }): Promise<void>;
}

export interface ChavePublicaQr {
  readonly kid: string;
  readonly publica: string;
}

export interface Pacote {
  readonly evento: EventoEquipe;
  readonly chaves: readonly ChavePublicaQr[];
  readonly participantes: readonly Participante[];
  readonly geradoEm: string;
}

export interface DependenciasCredenciamento {
  readonly repositorio: RepositorioCredenciamento;
  readonly auditoria: AuditoriaCredenciamento;
  /** Chaves públicas aceitas (a atual e, durante uma troca, a anterior). */
  readonly chaves: readonly ChavePublicaQr[];
  readonly agoraMs: () => number;
}

