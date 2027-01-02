/** Qual evento a aba Hoje acompanha: o que está acontecendo, senão o próximo com ingresso (ADR 0056). */
import type { Ingresso } from './modelo';

export function ingressoDaVez(ingressos: readonly Ingresso[], hoje: string): Ingresso | undefined {
  return [...ingressos]
    .filter((ingresso) => ingresso.evento.fim >= hoje && ingresso.evento.situacao !== 'cancelado')
    .sort((um, outro) => um.evento.inicio.localeCompare(outro.evento.inicio))[0];
}

/** O evento que acontece hoje; com mais de um, aquele em que a pessoa já entrou. */
export function ingressoDeHoje(ingressos: readonly Ingresso[], hoje: string): Ingresso | undefined {
  const deHoje = ingressos.filter(({ evento }) => evento.inicio <= hoje && evento.fim >= hoje && evento.situacao !== 'cancelado');
  return deHoje.find((ingresso) => ingresso.checkin) ?? ingressoDaVez(deHoje, hoje);
}

/** Primeiro o que está por vir, do mais próximo ao mais distante; depois o que passou ou foi cancelado, do mais recente ao mais antigo. */
export function emOrdemDeUso(ingressos: readonly Ingresso[], hoje: string): readonly Ingresso[] {
  const vale = ({ evento }: Ingresso) => evento.fim >= hoje && evento.situacao !== 'cancelado';
  const porInicio = (um: Ingresso, outro: Ingresso) => um.evento.inicio.localeCompare(outro.evento.inicio);
  return [...ingressos.filter(vale).sort(porInicio), ...ingressos.filter((ingresso) => !vale(ingresso)).sort((um, outro) => porInicio(outro, um))];
}

export interface IngressosDoMomento { readonly titulo: 'Hoje' | 'Depois' | 'Já foi'; readonly ingressos: readonly Ingresso[] }

/** A lista dividida como a aba mostra; grupo vazio não aparece. */
export function ingressosPorMomento(ingressos: readonly Ingresso[], hoje: string): readonly IngressosDoMomento[] {
  const momento = ({ evento }: Ingresso) => (evento.fim < hoje ? 'Já foi' : evento.inicio <= hoje ? 'Hoje' : 'Depois');
  const emOrdem = emOrdemDeUso(ingressos, hoje);
  return (['Hoje', 'Depois', 'Já foi'] as const).map((titulo) => ({ titulo, ingressos: emOrdem.filter((ingresso) => momento(ingresso) === titulo) })).filter((grupo) => grupo.ingressos.length);
}
