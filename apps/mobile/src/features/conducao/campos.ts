/** Os tipos de campo das peças e a conversão entre o que a pessoa vê e o que a API guarda. Regras puras. */
import type { Item, Valores } from './api';
import { horaFalada, horaLida } from '../../shared/evento/datas';
import { momentoEscrito, momentoLido } from './momento';

export interface Opcao { readonly valor: string; readonly rotulo: string }
export interface Campo {
  readonly nome: string;
  readonly tipo: 'texto' | 'longo' | 'numero' | 'momento' | 'hora' | 'opcao' | 'opcoes' | 'relacao' | 'sim' | 'arte';
  readonly rotulo: string;
  readonly dica?: string;
  readonly obrigatorio?: boolean;
  readonly opcoes?: readonly Opcao[];
  /** Em `relacao`: a lista da API de onde vêm as opções. */
  readonly lista?: string;
}

export type ValorDoCampo = string | boolean | readonly string[];
export type Formulario = Readonly<Record<string, ValorDoCampo>>;

export function valorInicial({ tipo, nome }: Campo, origem: Valores): ValorDoCampo {
  const valor = origem[nome];
  if (tipo === 'sim') return valor === true;
  if (tipo === 'opcoes') return Array.isArray(valor) ? valor as string[] : [];
  if (tipo === 'momento') return typeof valor === 'string' ? momentoEscrito(valor) : '';
  if (tipo === 'hora') return typeof valor === 'string' ? horaFalada(valor) : '';
  return valor === null || valor === undefined ? '' : String(valor);
}

export const formularioDe = (campos: readonly Campo[], origem: Item | Valores = {}): Formulario =>
  Object.fromEntries(campos.map((campo) => [campo.nome, valorInicial(campo, origem)]));

function valorParaApi({ tipo }: Campo, valor: ValorDoCampo | undefined): unknown {
  if (typeof valor !== 'string') return valor;
  const texto = valor.trim();
  if (!texto) return null;
  return tipo === 'numero' ? Number(texto) : tipo === 'momento' ? momentoLido(texto) : tipo === 'hora' ? horaLida(texto) : texto;
}

export type ErrosDoFormulario = Readonly<Record<string, string>>;

export function conferir(campos: readonly Campo[], formulario: Formulario): ErrosDoFormulario {
  return Object.fromEntries(campos.flatMap((campo) => {
    const valor = formulario[campo.nome];
    const vazio = typeof valor === 'string' && !valor.trim();
    if (campo.obrigatorio && vazio) return [[campo.nome, 'Falta preencher.']];
    if (campo.tipo === 'momento' && !vazio && !momentoLido(String(valor))) return [[campo.nome, 'Escreva dia e hora, como 13/03/2027 09:00.']];
    if (campo.tipo === 'hora' && !vazio && !horaLida(String(valor))) return [[campo.nome, 'Escreva a hora, como 9h ou 9h30.']];
    return [];
  }));
}

/** Ao criar, o campo vazio não vai; ao mudar, vai como nulo, para apagar o que havia. */
export function valoresDo(campos: readonly Campo[], formulario: Formulario, criando: boolean): Valores {
  const pares = campos.map((campo) => [campo.nome, valorParaApi(campo, formulario[campo.nome])] as const);
  return Object.fromEntries(criando ? pares.filter(([, valor]) => valor !== null) : pares);
}
