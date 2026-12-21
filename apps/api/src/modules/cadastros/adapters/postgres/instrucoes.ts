/** Instruções SQL dos cadastros, com parâmetros posicionais para os valores. */
import type { Valores } from '../../domain/campos.ts';
import type { NomeCadastro } from '../../domain/catalogo.ts';
import { coluna, colunaDoEscopo, colunasDeLeitura } from './colunas.ts';
import { TABELAS } from './tabelas.ts';

export interface Instrucao {
  readonly sql: string;
  readonly parametros: unknown[];
}

export function listagem(nome: NomeCadastro, escopoId: string): Instrucao {
  const { tabela, ordem } = TABELAS[nome];
  return { sql: `select ${colunasDeLeitura(nome)} from ${tabela} where ${colunaDoEscopo(nome)} = $1 order by ${ordem}`, parametros: [escopoId] };
}

export function insercao(nome: NomeCadastro, escopoId: string, pessoaId: string, valores: Valores): Instrucao {
  const { tabela, autor } = TABELAS[nome];
  const campos = Object.keys(valores);
  const colunas = [colunaDoEscopo(nome), ...(autor ? [autor] : []), ...campos.map(coluna)];
  const posicoes = colunas.map((_, indice) => `$${indice + 1}`).join(', ');
  return {
    sql: `insert into ${tabela} (${colunas.join(', ')}) values (${posicoes}) returning ${colunasDeLeitura(nome)}`,
    parametros: [escopoId, ...(autor ? [pessoaId] : []), ...campos.map((campo) => valores[campo])],
  };
}

export function alteracao(nome: NomeCadastro, escopoId: string, id: string, valores: Valores): Instrucao {
  const campos = Object.keys(valores);
  const atribuicoes = campos.map((campo, indice) => `${coluna(campo)} = $${indice + 3}`).join(', ');
  return {
    sql: `update ${TABELAS[nome].tabela} set ${atribuicoes}
          where id = $1 and ${colunaDoEscopo(nome)} = $2 returning ${colunasDeLeitura(nome)}`,
    parametros: [id, escopoId, ...campos.map((campo) => valores[campo])],
  };
}

export const remocao = (nome: NomeCadastro, escopoId: string, id: string): Instrucao => ({
  sql: `delete from ${TABELAS[nome].tabela} where id = $1 and ${colunaDoEscopo(nome)} = $2 returning id`,
  parametros: [id, escopoId],
});
