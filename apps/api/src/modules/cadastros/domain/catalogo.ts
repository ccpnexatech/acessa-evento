/**
 * Catálogo dos cadastros simples do organizador: o que cada um aceita.
 * Operações com regra própria (reservar estande, assinar contrato, emitir
 * credencial, convidar) não estão aqui: têm caso de uso próprio.
 */
import type { Cadastro } from './cadastro.ts';
import { CADASTROS_DA_FEIRA } from './cadastros-da-feira.ts';
import { CADASTROS_DA_ORGANIZACAO } from './cadastros-da-organizacao.ts';
import { CADASTROS_DA_PROGRAMACAO } from './cadastros-da-programacao.ts';
import { CADASTROS_DAS_PECAS } from './cadastros-das-pecas.ts';
import { CADASTROS_DAS_PESSOAS } from './cadastros-das-pessoas.ts';
import { CADASTROS_DO_ESPACO } from './cadastros-do-espaco.ts';

export type { Cadastro } from './cadastro.ts';
export { CATEGORIAS, CATEGORIAS_PARCEIRO } from './categorias.ts';
export type { Categoria } from './categorias.ts';

export const CADASTROS = {
  ...CADASTROS_DA_ORGANIZACAO,
  ...CADASTROS_DO_ESPACO,
  ...CADASTROS_DA_PROGRAMACAO,
  ...CADASTROS_DA_FEIRA,
  ...CADASTROS_DAS_PECAS, ...CADASTROS_DAS_PESSOAS,
} as const satisfies Record<string, Cadastro>;

export type NomeCadastro = keyof typeof CADASTROS;
export const NOMES_CADASTRO = Object.keys(CADASTROS) as NomeCadastro[];
export const cadastro = (nomeCadastro: NomeCadastro): Cadastro => CADASTROS[nomeCadastro];
