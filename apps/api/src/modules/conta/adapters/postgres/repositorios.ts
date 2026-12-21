/**
 * Adaptadores Postgres das portas do módulo conta. Cada operação abre a
 * própria transação com o contexto mínimo que a RLS exige (ADR 0002).
 */
export { auditoriaPostgres } from './auditoria.ts';
export { repositorioCodigos } from './codigos.ts';
export { repositorioPessoas } from './pessoas.ts';
export { registrosAcessoPostgres } from './registros-acesso.ts';
export { repositorioSessoes } from './sessoes.ts';
