/** A programação do jeito que a tela mostra: por dia, por hora, com quem está junto e o que se atropela. Regras puras. */
import { horaDe, lugarNoEvento } from './horas';
import type { Atividade, Palestrante, Sala } from './modelo';

/** Uma atividade já no relógio do evento. */
export interface NoRelogio {
  readonly id: string;
  readonly titulo: string;
  readonly dia: number;
  readonly comeca: number;
  readonly dura: number;
  readonly salaId: string | null;
  readonly quemFala: readonly string[];
  readonly recursos: readonly string[];
}

export function noRelogio({ id, titulo, inicio, fim, salaId, quemFala, recursos }: Atividade, primeiroDia: string): NoRelogio {
  const { dia, minuto } = lugarNoEvento(inicio, primeiroDia);
  return { id, titulo, dia, comeca: minuto, dura: Math.round((Date.parse(fim) - Date.parse(inicio)) / 60_000), salaId, quemFala, recursos };
}

export const termina = ({ comeca, dura }: Pick<NoRelogio, 'comeca' | 'dura'>): number => comeca + dura;
/** Duas atividades dividem algum minuto. */
export const seCruzam = (uma: Pick<NoRelogio, 'comeca' | 'dura'>, outra: Pick<NoRelogio, 'comeca' | 'dura'>): boolean => uma.comeca < termina(outra) && termina(uma) > outra.comeca;

export const doDia = (atividades: readonly NoRelogio[], dia: number, salas: readonly Sala[]): NoRelogio[] => {
  const ordemDaSala = (salaId: string | null) => salas.findIndex(({ id }) => id === salaId);
  return atividades.filter((atividade) => atividade.dia === dia).sort((uma, outra) => uma.comeca - outra.comeca || ordemDaSala(uma.salaId) - ordemDaSala(outra.salaId));
};

export interface BlocoDaHora {
  readonly comeca: number;
  readonly atividades: readonly NoRelogio[];
  /** O tempo vazio antes deste bloco, quando passa de meia hora. */
  readonly livreDesde: number | null;
}

/** Junta o que começa na mesma hora e acha os buracos desde que o evento abre. */
export function blocosDoDia(atividades: readonly NoRelogio[], abre: number): BlocoDaHora[] {
  let ocupadoAte = abre;
  return [...new Set(atividades.map(({ comeca }) => comeca))].map((comeca) => {
    const juntas = atividades.filter((atividade) => atividade.comeca === comeca);
    const livreDesde = comeca - ocupadoAte >= 30 ? ocupadoAte : null;
    ocupadoAte = Math.max(ocupadoAte, ...juntas.map(termina));
    return { comeca, atividades: juntas, livreDesde };
  });
}

export const nomesEmLista = (nomes: readonly string[]): string => (nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}` : nomes[0] ?? '');
export const nomesDe = (ids: readonly string[], palestrantes: readonly Palestrante[]): string[] =>
  ids.flatMap((id) => palestrantes.find((pessoa) => pessoa.id === id)?.nome ?? []);
export const horario = (atividade: NoRelogio): string => `${horaDe(atividade.comeca)} às ${horaDe(termina(atividade))}`;
