/** Qual evento a aba Hoje acompanha: o que está acontecendo, senão o próximo com ingresso (ADR 0056). */
import type { Ingresso } from './modelo';

export function ingressoDaVez(ingressos: readonly Ingresso[], hoje: string): Ingresso | undefined {
  return [...ingressos]
    .filter((ingresso) => ingresso.evento.fim >= hoje && ingresso.evento.situacao !== 'cancelado')
    .sort((um, outro) => um.evento.inicio.localeCompare(outro.evento.inicio))[0];
}
