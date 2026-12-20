/** Agrupa os eventos pelo mês em que começam, na ordem em que chegaram da API. */
import type { ResumoEvento } from './modelo';

export interface GrupoDoMes {
  /** AAAA-MM, estável para a chave da lista. */
  readonly chave: string;
  /** "Julho de 2026". */
  readonly titulo: string;
  readonly eventos: readonly ResumoEvento[];
}

const nomeDoMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function tituloDoMes(chave: string): string {
  const texto = nomeDoMes.format(new Date(`${chave}-15T12:00:00Z`));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function agruparPorMes(eventos: readonly ResumoEvento[]): readonly GrupoDoMes[] {
  const grupos = new Map<string, ResumoEvento[]>();
  for (const evento of eventos) {
    const chave = evento.inicio.slice(0, 7);
    grupos.set(chave, [...(grupos.get(chave) ?? []), evento]);
  }
  return [...grupos].map(([chave, doMes]) => ({ chave, titulo: tituloDoMes(chave), eventos: doMes }));
}
