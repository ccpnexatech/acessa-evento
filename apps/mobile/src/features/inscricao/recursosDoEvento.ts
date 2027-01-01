/** Como a página do evento fala dos recursos de acessibilidade: o nome inteiro e o que falta (ADR 0058). */
import type { RecursoEvento } from './modelo';

export const NOME_COMPLETO_DO_RECURSO: Readonly<Record<RecursoEvento, string>> = {
  libras: 'Intérprete de Libras', legenda: 'Legenda', audiodescricao: 'Audiodescrição', acesso_sem_degraus: 'Entrada sem degraus',
};

const COMO_FALTA: Readonly<Record<RecursoEvento, string>> = {
  libras: 'intérprete de Libras', legenda: 'legenda', audiodescricao: 'audiodescrição', acesso_sem_degraus: 'entrada sem degraus',
};

/** "Não há legenda nem audiodescrição."; sem nada informado, diz que falta informar. */
export function fraseDoQueFalta(oferecidos: readonly RecursoEvento[]): string | null {
  if (!oferecidos.length) return 'A organização ainda não informou o que oferece.';
  const faltam = (Object.keys(COMO_FALTA) as RecursoEvento[]).filter((recurso) => !oferecidos.includes(recurso)).map((recurso) => COMO_FALTA[recurso]);
  if (!faltam.length) return null;
  const ultimo = faltam.at(-1);
  return `Não há ${faltam.length === 1 ? ultimo : `${faltam.slice(0, -1).join(', ')} nem ${ultimo}`}.`;
}
