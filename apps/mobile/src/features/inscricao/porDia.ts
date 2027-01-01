/** A lista de eventos por dia e por tema, como a aba Eventos mostra (ADR 0058). Regras puras. */
import { diaPorExtenso, mesCurto, numeroDoDia } from '../../shared/evento/datas';
import type { ResumoEvento, TipoEvento } from './modelo';

export type Tema = 'todos' | 'aprender' | 'cultura' | 'esporte';

export const TEMAS: readonly { valor: Tema; rotulo: string }[] = [
  { valor: 'todos', rotulo: 'Todos' }, { valor: 'aprender', rotulo: 'Aprender' }, { valor: 'cultura', rotulo: 'Cultura' }, { valor: 'esporte', rotulo: 'Esporte' },
];

const TEMA_DO_TIPO: Readonly<Record<TipoEvento, Tema>> = {
  congresso: 'aprender', curso: 'aprender', encontro: 'aprender', feira: 'aprender', cultura: 'cultura', festival: 'cultura', show: 'cultura', esporte: 'esporte',
};

export interface GrupoDoDia {
  /** AAAA-MM-DD; o que já começou entra no dia de hoje. */
  readonly dia: string;
  readonly titulo: string;
  /** Em cima do número, na faixa de dias: "hoje" ou o mês. */
  readonly acima: string;
  readonly numero: string;
  readonly eventos: readonly ResumoEvento[];
}

export const doTema = (eventos: readonly ResumoEvento[], tema: Tema): readonly ResumoEvento[] =>
  tema === 'todos' ? eventos : eventos.filter((evento) => evento.tipo && TEMA_DO_TIPO[evento.tipo] === tema);

/** O que já terminou sai; o resto fica no dia em que começa, do mais próximo ao mais distante. */
export function agruparPorDia(eventos: readonly ResumoEvento[], hoje: string): readonly GrupoDoDia[] {
  const grupos = new Map<string, ResumoEvento[]>();
  for (const evento of eventos.filter((candidato) => candidato.fim >= hoje)) {
    const dia = evento.inicio < hoje ? hoje : evento.inicio;
    grupos.set(dia, [...(grupos.get(dia) ?? []), evento]);
  }
  return [...grupos].sort(([um], [outro]) => um.localeCompare(outro)).map(([dia, doDia]) => ({
    dia, eventos: doDia, numero: numeroDoDia(dia), titulo: dia === hoje ? 'Hoje' : diaPorExtenso(dia, hoje), acima: dia === hoje ? 'hoje' : mesCurto(dia),
  }));
}
