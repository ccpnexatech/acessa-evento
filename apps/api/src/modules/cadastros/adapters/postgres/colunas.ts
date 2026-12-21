/** Colunas lidas e escritas, montadas a partir do catálogo. */
import type { Campo } from '../../domain/campos.ts';
import { CADASTROS } from '../../domain/catalogo.ts';
import type { NomeCadastro } from '../../domain/catalogo.ts';
import { TABELAS } from './tabelas.ts';

/** Nome do campo na API (camelCase) para a coluna (snake_case). */
export const coluna = (campo: string): string => campo.replace(/[A-Z]/g, (letra) => `_${letra.toLowerCase()}`);

/** Como a coluna volta para a API: datas e decimais em formato estável. */
function leitura(nomeCampo: string, campo: Campo): string {
  const nomeColuna = coluna(nomeCampo);
  if (campo.tipo === 'data') return `to_char(${nomeColuna}, 'YYYY-MM-DD') as "${nomeCampo}"`;
  if (campo.tipo === 'numero') return `${nomeColuna}::float8 as "${nomeCampo}"`;
  if (campo.tipo === 'opcoes') return `${nomeColuna}::text[] as "${nomeCampo}"`;
  return `${nomeColuna} as "${nomeCampo}"`;
}

export function colunasDeLeitura(nome: NomeCadastro): string {
  return [
    'id',
    ...Object.entries(CADASTROS[nome].campos).map(([nomeCampo, campo]) => leitura(nomeCampo, campo as Campo)),
    ...Object.entries(TABELAS[nome].extras ?? {}).map(([api, sql]) => `${sql} as "${api}"`),
  ].join(', ');
}

export const colunaDoEscopo = (nome: NomeCadastro): string => (CADASTROS[nome].escopo === 'evento' ? 'evento_id' : 'organizacao_id');
