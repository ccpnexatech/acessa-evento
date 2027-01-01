/** O que mostrar em "Agora" e como a programação se divide em horários (ADR 0058). Regras puras. */
import type { Atividade } from './modelo';
import { acontecendoAgora, horaCheia } from './tempo';

export interface AtividadeDaVez { readonly atividade: Atividade; readonly emAndamento: boolean }

/** A que a pessoa pôs na agenda dela vem antes; sem nada em andamento, a próxima do mesmo dia. */
export function atividadeDaVez(atividades: readonly Atividade[], favoritas: ReadonlySet<string>, agora: Date): AtividadeDaVez | null {
  const preferida = (lista: readonly Atividade[]) => lista.find((atividade) => favoritas.has(atividade.id)) ?? lista[0];
  const correndo = preferida(atividades.filter((atividade) => acontecendoAgora(atividade, agora)));
  if (correndo) return { atividade: correndo, emAndamento: true };
  const logo = atividades.filter((atividade) => Date.parse(atividade.inicio) > agora.getTime() && Date.parse(atividade.inicio) - agora.getTime() < 12 * 3_600_000)
    .sort((uma, outra) => uma.inicio.localeCompare(outra.inicio))[0];
  return logo ? { atividade: logo, emAndamento: false } : null;
}

export interface Horario { readonly chave: string; readonly titulo: string; readonly correndo: boolean; readonly atividades: readonly Atividade[] }

/** Junta o que começa na mesma hora: "Agora, até 15h", "Das 15h30 às 16h30". */
export function porHorario(atividades: readonly Atividade[], fuso: string, agora: Date): readonly Horario[] {
  const grupos = new Map<string, Atividade[]>();
  for (const atividade of [...atividades].sort((uma, outra) => uma.inicio.localeCompare(outra.inicio))) grupos.set(atividade.inicio, [...(grupos.get(atividade.inicio) ?? []), atividade]);
  return [...grupos].map(([inicio, juntas]) => {
    const fim = juntas.reduce((maior, atividade) => (atividade.fim > maior ? atividade.fim : maior), juntas[0]?.fim ?? inicio);
    const correndo = acontecendoAgora({ inicio, fim }, agora);
    return { chave: inicio, correndo, atividades: juntas, titulo: correndo ? `Agora, até ${horaCheia(fim, fuso)}` : `Das ${horaCheia(inicio, fuso)} às ${horaCheia(fim, fuso)}` };
  });
}
