/** O que um cadastro simples declara, e os campos que vários repetem. */
import type { Campos } from './campos.ts';

export interface Cadastro {
  /** A quem o cadastro pertence: é o que a URL e a permissão do banco usam. */
  readonly escopo: 'evento' | 'organizacao';
  readonly campos: Campos;
  /** Operações oferecidas; o padrão é todas. */
  readonly sem?: readonly ('alterar' | 'apagar')[];
}

export const campoNome = (maximo: number, minimo = 2) =>
  ({ tipo: 'texto', rotulo: 'Nome', min: minimo, max: maximo, obrigatorio: true }) as const;

export const preco = { tipo: 'inteiro', rotulo: 'Preço', min: 0, max: 100_000_000, obrigatorio: true } as const;
