/** Como cada cadastro descreve os próprios campos (ADR 0029). Puro. */
import { ErroDominio } from '../../../shared/dominio/erro.ts';

interface Base {
  /** Nome do campo como a pessoa lê na tela; abre a mensagem de erro. */
  readonly rotulo: string;
  /** Obrigatório ao criar. Campo obrigatório nunca aceita nulo. */
  readonly obrigatorio?: boolean;
}

export type Campo = Base & (
  | { readonly tipo: 'texto'; readonly min?: number; readonly max: number; readonly padrao?: RegExp; readonly maiusculas?: boolean }
  | { readonly tipo: 'inteiro' | 'numero'; readonly min?: number; readonly max?: number }
  | { readonly tipo: 'booleano' | 'uuid' | 'instante' | 'data' | 'url' | 'cnpj' }
  | { readonly tipo: 'opcao'; readonly opcoes: readonly string[] }
  | { readonly tipo: 'opcoes'; readonly opcoes: readonly string[] }
  | { readonly tipo: 'textos'; readonly max: number; readonly maxItens: number }
);

export type Campos = Readonly<Record<string, Campo>>;
export type Valor = string | number | boolean | null | readonly string[];
export type Valores = Readonly<Record<string, Valor>>;

/** Um campo de um tipo só, para o validador daquele tipo. */
export type CampoDo<Tipo extends Campo['tipo']> = Extract<Campo, { tipo: Tipo }> & { tipo: Tipo };

export const invalido = (campo: Campo, motivo: string) => new ErroDominio('dados_invalidos', `${campo.rotulo}: ${motivo}`);
