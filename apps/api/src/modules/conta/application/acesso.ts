/**
 * Casos de uso do acesso sem senha: pedir código, entrar e autenticar.
 * Cadastro = primeiro login (a conta nasce quando o código confere).
 */
export { Autenticar } from './autenticar.ts';
export type { Sessao } from './autenticar.ts';
export { CONTEXTO } from './contexto.ts';
export { Entrar } from './entrar.ts';
export type { ResultadoEntrada } from './entrar.ts';
export { PedirCodigo } from './pedir-codigo.ts';
