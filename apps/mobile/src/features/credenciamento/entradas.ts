/** Quem já entrou, as últimas entradas e a busca por nome. Regras puras. */
import { semAcento } from '../../shared/texto';
import type { Pacote, Participante } from './modelo';

/** Busca por nome, sem acento, a partir de 2 letras; no máximo 30 resultados. */
export function buscarPorNome(pacote: Pacote, termo: string, jaEntrou: (ingressoId: string) => boolean = () => false): Participante[] {
  const procurado = semAcento(termo.trim());
  if (procurado.length < 2) return [];
  const achados = pacote.participantes.filter((participante) => semAcento(participante.nome).includes(procurado));
  return [...achados.filter(({ ingressoId }) => !jaEntrou(ingressoId)), ...achados.filter(({ ingressoId }) => jaEntrou(ingressoId))].slice(0, 30);
}

export interface EntradaRecente {
  readonly ingressoId: string;
  readonly nome: string;
  readonly tipo: string;
  readonly em: string;
  readonly portao: string;
}

/** Quantas pessoas já entraram e as últimas entradas, da mais nova para a mais antiga. */
export function entradasDoEvento(
  participantes: readonly Participante[],
  primeiraEntrada: (ingressoId: string) => { readonly em: string; readonly portao: string } | null,
  limite = 5,
): { readonly total: number; readonly ultimas: readonly EntradaRecente[] } {
  const entradas = participantes.flatMap((participante) => {
    const entrada = primeiraEntrada(participante.ingressoId);
    return entrada ? [{ ingressoId: participante.ingressoId, nome: participante.nome, tipo: participante.tipo, ...entrada }] : [];
  });
  const ultimas = [...entradas].sort((primeiro, segundo) => Date.parse(segundo.em) - Date.parse(primeiro.em)).slice(0, limite);
  return { total: entradas.length, ultimas };
}
