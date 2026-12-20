/** Regras puras da vitrine: o dia de hoje, a contagem e como a lista se divide em seções. */
import { combina } from '../../shared/vitrine/interesses';
import type { Interesses } from '../../shared/vitrine/interesses';
import { situacao } from './modelo';
import type { ResumoEvento } from './modelo';

export const hojeEm = (fuso = 'America/Fortaleza'): string => new Intl.DateTimeFormat('en-CA', { timeZone: fuso }).format(new Date());

export const contagemDeEventos = (total: number): string => (total === 1 ? '1 evento' : `${total} eventos`);

/** O primeiro que está acontecendo ou o próximo com inscrição aberta ganha o cartão grande. */
export function escolherDestaque(lista: readonly ResumoEvento[], hoje: string): ResumoEvento | undefined {
  return lista.find((evento) => situacao(evento, hoje) === 'agora') ?? lista.find((evento) => situacao(evento, hoje) === 'futuro' && evento.inscricoesAbertas);
}

export interface SecoesDaVitrine {
  readonly destaque: ResumoEvento | undefined;
  readonly paraVoce: readonly ResumoEvento[];
  readonly resto: readonly ResumoEvento[];
}

/** Sem filtro: destaque, depois "Para você" (pelos interesses) e o resto. Com filtro, só a lista. */
export function secoesDaVitrine(eventos: readonly ResumoEvento[], filtrando: boolean, hoje: string, interesses?: Interesses): SecoesDaVitrine {
  const destaque = filtrando ? undefined : escolherDestaque(eventos, hoje);
  const semDestaque = eventos.filter((evento) => evento !== destaque);
  const paraVoce = !filtrando && interesses ? semDestaque.filter((evento) => combina(evento, interesses)) : [];
  return { destaque, paraVoce, resto: semDestaque.filter((evento) => !paraVoce.includes(evento)) };
}
