/**
 * O que "Montar meu evento" manda para a API, montado a partir do rascunho:
 * o evento novo e o complemento (recursos, descrição e capa). Regras puras.
 */
import type { NovoEvento } from './api';
import { capaDoRascunho } from './capa';
import { dataIso, slugDoNome, termosDoTexto } from './campos';
import type { RascunhoEvento } from './modelo';

export interface Complemento {
  readonly recursosOferecidos: RascunhoEvento['recursos'];
  readonly descricao?: string;
  readonly capaUrl?: string;
  readonly capaDescricao?: string;
}

/** O evento a criar; null se datas ou tipo ainda não valem (o passo do evento não deixa chegar aqui assim). */
export function novoEvento(rascunho: RascunhoEvento): NovoEvento | null {
  const inicio = dataIso(rascunho.inicio);
  const fim = dataIso(rascunho.fim);
  if (!inicio || !fim || !rascunho.tipo) return null;
  return {
    nome: rascunho.nome.trim(),
    slug: slugDoNome(rascunho.nome, inicio.slice(0, 4)),
    inicio,
    fim,
    local: rascunho.local.trim(),
    tipo: rascunho.tipo,
    termos: termosDoTexto(rascunho.termos),
  };
}

/** Recursos, descrição e capa; null quando não há nada a completar depois de criar. */
export function complementoDoEvento(rascunho: RascunhoEvento): Complemento | null {
  const descricao = rascunho.descricao.trim();
  const capa = capaDoRascunho(rascunho);
  if (!rascunho.recursos.length && !descricao && !capa) return null;
  return { recursosOferecidos: rascunho.recursos, ...(descricao ? { descricao } : {}), ...(capa ?? {}) };
}

export const mensagemDaFalhaAoCriar = (falha: unknown): string =>
  (falha instanceof Error && falha.message ? falha.message : 'Não deu para criar agora. Confira a internet e tente de novo.');

export const semErros = (erros: object): boolean => Object.keys(erros).length === 0;
