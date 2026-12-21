/** Contextos de criptografia da conta e o hash do código de acesso. */
import type { DependenciasConta } from './portas.ts';

export const CONTEXTO = {
  email: 'pessoa.email',
  codigo: 'codigo_acesso',
  token: 'sessao.token',
} as const;

export const hashDoCodigo = (dependencias: DependenciasConta, email: string, codigo: string): Uint8Array =>
  dependencias.protecao.indice(`${email}|${codigo}`, CONTEXTO.codigo);
