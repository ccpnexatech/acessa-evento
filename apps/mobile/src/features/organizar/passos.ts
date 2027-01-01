/** O nome abre a criação; as outras perguntas ficam numa lista, na ordem que a pessoa quiser (ADR 0058). */
import type { RascunhoEvento } from './modelo';
import { errosDaOrganizacao, errosDasVagas, errosDoEvento } from './validacao';
import type { Erros } from './validacao';

export const PERGUNTAS = ['Qual é o nome do evento?', 'Quando vai ser?', 'Onde vai ser?', 'Quantas pessoas cabem?'] as const;
/** Cada linha de "Falta para abrir" leva à pergunta dela. */
export const PERGUNTA_DO_ITEM: Readonly<Record<string, number>> = { dia: 1, lugar: 2, vagas: 3 };

const CAMPOS: readonly (readonly (keyof RascunhoEvento)[])[] = [['nome', 'tipo'], ['inicio', 'fim', 'abre', 'fecha'], ['local']];

export function errosDaPergunta(passo: number, rascunho: RascunhoEvento, hoje: string): Erros {
  if (passo === CAMPOS.length) return { ...errosDasVagas(rascunho), ...errosDaOrganizacao(rascunho) };
  const todos = errosDoEvento(rascunho, hoje);
  return Object.fromEntries((CAMPOS[passo] ?? []).flatMap((campo) => (todos[campo] ? [[campo, todos[campo]]] : [])));
}
