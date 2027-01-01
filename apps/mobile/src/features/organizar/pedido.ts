/**
 * O que "Montar meu evento" manda para a API, montado a partir do rascunho:
 * o evento novo e o complemento (recursos, descrição e capa). Regras puras.
 */
import type { NovoEvento } from './api';
import { horaLida } from '../../shared/evento/datas';
import { dataIso, slugDoNome } from './campos';
import type { RascunhoEvento } from './modelo';

export function novoEvento(rascunho: RascunhoEvento): NovoEvento | null {
  const inicio = dataIso(rascunho.inicio);
  // Sem último dia, o evento é de um dia só.
  const fim = rascunho.fim.trim() ? dataIso(rascunho.fim) : inicio;
  if (!inicio || !fim || !rascunho.tipo) return null;
  const [abre, fecha] = [horaLida(rascunho.abre), horaLida(rascunho.fecha)];
  return {
    nome: rascunho.nome.trim(),
    slug: slugDoNome(rascunho.nome, inicio.slice(0, 4)),
    inicio,
    fim,
    local: rascunho.local.trim(),
    tipo: rascunho.tipo,
    termos: [],
    ...(abre ? { abre } : {}),
    ...(fecha ? { fecha } : {}),
  };
}

/** Recursos, descrição e capa; null quando não há nada a completar depois de criar. */
export const mensagemDaFalhaAoCriar = (falha: unknown): string =>
  (falha instanceof Error && falha.message ? falha.message : 'Não deu para criar agora. Confira a internet e tente de novo.');

export const semErros = (erros: object): boolean => Object.keys(erros).length === 0;
