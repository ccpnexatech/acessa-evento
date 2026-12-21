/** Os termos e a privacidade com quem opera o app, que vem do build (documento.ts explica). */
import { CONTATO_PRIVACIDADE, CONTROLADOR } from '../config';
import type { Responsavel } from './documento';
import { privacidade } from './privacidade';
import { termos } from './termosDeUso';

export { VERSAO_TERMOS } from './documento';
export type { Documento, Responsavel, SecaoTexto } from './documento';
export { privacidade } from './privacidade';
export { termos } from './termosDeUso';

const responsavel: Responsavel = { controlador: CONTROLADOR, contato: CONTATO_PRIVACIDADE };
export const TERMOS = termos(responsavel);
export const PRIVACIDADE = privacidade(responsavel);
