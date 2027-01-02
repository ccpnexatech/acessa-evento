/** O que acontece quando duas coisas caem na mesma sala ou na mesma pessoa, e como arrumar com um toque. Regras puras. */
import { horaDe } from './horas';
import type { Palestrante, Sala } from './modelo';
import { nomesDe, seCruzam, termina } from './programa';
import type { NoRelogio } from './programa';

const mesmaSala = (uma: NoRelogio, outra: NoRelogio): boolean => uma.dia === outra.dia && uma.salaId === outra.salaId;

/** O alerta que aparece no cartão de uma atividade já colocada. */
export function alertaDa(atividade: NoRelogio, todas: readonly NoRelogio[], salas: readonly Sala[], palestrantes: readonly Palestrante[]): string {
  const outras = todas.filter((outra) => outra.id !== atividade.id && outra.dia === atividade.dia && seCruzam(outra, atividade));
  for (const outra of outras) {
    const [pessoa] = nomesDe(atividade.quemFala.filter((id) => outra.quemFala.includes(id)), palestrantes);
    if (pessoa) return `${pessoa} também está em ${salas.find(({ id }) => id === outra.salaId)?.nome ?? 'outro lugar'}`;
    if (mesmaSala(outra, atividade)) return 'Duas atividades na mesma sala';
  }
  return '';
}

export interface Conflito {
  readonly aviso: string;
  /** A sala só fica livre nesta hora: o botão oferece começar nela. */
  readonly livreAs: number | null;
  /** As seguintes que precisam andar para caber: o id e a hora nova. */
  readonly empurradas: readonly { readonly id: string; readonly comeca: number }[];
}

function empurrar(nova: NoRelogio, outras: readonly NoRelogio[]): { id: string; comeca: number }[] {
  let livre = termina(nova);
  return outras.filter((outra) => mesmaSala(outra, nova) && outra.comeca >= nova.comeca).sort((uma, outra) => uma.comeca - outra.comeca).flatMap((outra) => {
    if (outra.comeca >= livre) return [];
    const comeca = livre;
    livre += outra.dura;
    return [{ id: outra.id, comeca }];
  });
}

export function conflitoDa(nova: NoRelogio, todas: readonly NoRelogio[], salas: readonly Sala[], palestrantes: readonly Palestrante[]): Conflito {
  const outras = todas.filter((outra) => outra.id !== nova.id && outra.dia === nova.dia);
  const naSala = outras.filter((outra) => mesmaSala(outra, nova) && seCruzam(outra, nova));
  const sala = salas.find(({ id }) => id === nova.salaId)?.nome;
  const antes = naSala.filter((outra) => outra.comeca < nova.comeca).sort((uma, outra) => termina(outra) - termina(uma))[0];
  if (antes) return { aviso: `${sala ?? 'Esse horário'} está ocupado até ${horaDe(termina(antes))}.`, livreAs: termina(antes), empurradas: [] };
  if (naSala[0]) return { aviso: `${sala ?? 'O lugar'} já tem ${naSala[0].titulo} nesse horário.`, livreAs: null, empurradas: empurrar(nova, outras) };
  const comGente = outras.find((outra) => seCruzam(outra, nova) && outra.quemFala.some((id) => nova.quemFala.includes(id)));
  const [pessoa] = nomesDe(nova.quemFala.filter((id) => comGente?.quemFala.includes(id)), palestrantes);
  return { aviso: pessoa && comGente ? `${pessoa} já está em ${salas.find(({ id }) => id === comGente.salaId)?.nome ?? comGente.titulo} nesse horário.` : '', livreAs: null, empurradas: [] };
}

/** A primeira sala livre naquele horário; se todas estão cheias, a primeira. */
export const salaLivre = (salas: readonly Sala[], atividades: readonly NoRelogio[], horarioPedido: Pick<NoRelogio, 'dia' | 'comeca' | 'dura'>): string | null =>
  (salas.find(({ id }) => !atividades.some((outra) => outra.dia === horarioPedido.dia && outra.salaId === id && seCruzam(outra, horarioPedido))) ?? salas[0])?.id ?? null;
