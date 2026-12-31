/**
 * Portas do módulo conta (Dependency Inversion). Os casos de uso só
 * conhecem estas interfaces; Postgres, e-mail e criptografia são adaptadores.
 */
import type { RepositorioCodigos, RepositorioPessoas, RepositorioSessoes } from './portas-de-dados.ts';

export type { CodigoAtivo, Pessoa, RepositorioCodigos, RepositorioPessoas, RepositorioSessoes } from './portas-de-dados.ts';

export interface EnviadorEmail {
  enviarCodigo(email: string, codigo: string): Promise<void>;
}

export interface Auditoria {
  registrar(evento: { atorId: string | null; acao: string; dados?: Record<string, unknown> }): Promise<void>;
}

/** Criptografia de dados pessoais (implementada em shared/cripto). */
export interface Protecao {
  cifrar(texto: string, contexto: string): Uint8Array;
  decifrar(cifrado: Uint8Array, contexto: string): string;
  indice(valor: string, contexto: string): Uint8Array;
}

export interface Aleatorio {
  codigoSeisDigitos(email: string): string;
  /** Token de sessão com pelo menos 256 bits de entropia. */
  token(): string;
  uuid(): string;
}

export interface Relogio {
  agora(): Date;
}

/** Registros de acesso do Marco Civil (art. 15): data, hora e IP, 6 meses em sigilo (ADR 0040). */
export interface RegistrosAcesso {
  registrar(registro: { readonly pessoaId: string; readonly ip: string; readonly evento: 'entrada' | 'uso' }): Promise<void>;
}

export interface DependenciasConta {
  readonly codigos: RepositorioCodigos;
  readonly pessoas: RepositorioPessoas;
  readonly sessoes: RepositorioSessoes;
  readonly email: EnviadorEmail;
  readonly auditoria: Auditoria;
  readonly protecao: Protecao;
  readonly aleatorio: Aleatorio;
  readonly relogio: Relogio;
  /** Ausente em testes de unidade que não tratam do Marco Civil. */
  readonly registros?: RegistrosAcesso;
}
