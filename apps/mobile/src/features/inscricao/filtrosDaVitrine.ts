/** Filtros da vitrine: o que vai para a API e o que se aplica na lista já baixada. Regras puras. */
import { semAcento } from '../../shared/texto';
import type { RecursoEvento, TipoEvento } from '../../shared/vitrine/vocabulario';
import type { ResumoEvento } from './modelo';

/** A busca só vai para a API com 2 letras ou mais, como a API pede. */
export interface FiltrosEventos {
  readonly recurso?: RecursoEvento;
  readonly tipo?: TipoEvento;
  readonly busca?: string;
}

export const buscaValida = (texto: string | undefined): string | undefined => {
  const limpo = (texto ?? '').trim().replace(/\s+/g, ' ');
  return limpo.length >= 2 ? limpo.slice(0, 60) : undefined;
};

/** O que a tela de busca filtra: o que precisa ter, onde e o que foi escrito. */
export interface FiltrosDaBusca {
  readonly recursos: readonly RecursoEvento[];
  readonly cidade: string | null;
  readonly texto: string;
}

/** "Centro de Eventos, Fortaleza" fica em Fortaleza. */
export const cidadeDoEvento = (local: string): string => local.split(',').at(-1)?.trim() ?? local;

/** As cidades com evento, da que tem mais para a que tem menos. */
export function cidadesDaLista(eventos: readonly ResumoEvento[]): readonly string[] {
  const contagem = new Map<string, number>();
  for (const { local } of eventos) contagem.set(cidadeDoEvento(local), (contagem.get(cidadeDoEvento(local)) ?? 0) + 1);
  return [...contagem].sort(([, um], [, outro]) => outro - um).map(([cidade]) => cidade);
}

/** Busca por nome, local ou assunto, sem acento e sem maiúscula; funciona também na cópia salva (ADR 0048). */
export function filtrarLocal(eventos: readonly ResumoEvento[], { recursos, cidade, texto }: FiltrosDaBusca): ResumoEvento[] {
  const busca = semAcento(texto.trim());
  return eventos.filter((evento) =>
    recursos.every((recurso) => evento.recursosOferecidos.includes(recurso))
    && (!cidade || cidadeDoEvento(evento.local) === cidade)
    && (!busca || [evento.nome, evento.local, ...(evento.termos ?? [])].some((campo) => semAcento(campo).includes(busca))));
}
