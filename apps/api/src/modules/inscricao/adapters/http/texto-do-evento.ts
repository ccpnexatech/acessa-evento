/** Textos da página pública do evento: nomes dos recursos, período e resumo. */
import type { DetalheEvento, RecursoEvento } from '../../domain/inscricao.ts';

/** Esquema do app (apps/mobile/app.json). */
export const ESQUEMA_APP = 'acessaevento';

export const NOME_RECURSO: Readonly<Record<RecursoEvento, string>> = {
  libras: 'Intérprete de Libras',
  legenda: 'Legenda ao vivo',
  audiodescricao: 'Audiodescrição',
  acesso_sem_degraus: 'Acesso sem degraus',
};

export function escapar(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** "1 a 3 de julho de 2026", como no app. As datas chegam como AAAA-MM-DD. */
export function periodo(inicio: string, fim: string): string {
  const data = (dia: string, opcoes: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...opcoes }).format(new Date(`${dia}T12:00:00Z`));
  const completo: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
  if (inicio === fim) return data(inicio, completo);
  if (inicio.slice(0, 4) !== fim.slice(0, 4)) return `${data(inicio, completo)} a ${data(fim, completo)}`;
  return inicio.slice(0, 7) === fim.slice(0, 7)
    ? `${data(inicio, { day: 'numeric' })} a ${data(fim, completo)}`
    : `${data(inicio, { day: 'numeric', month: 'long' })} a ${data(fim, completo)}`;
}

/** Resumo de uma linha para a prévia do link. */
export function resumoDoEvento(evento: DetalheEvento): string {
  const partes = [periodo(evento.inicio, evento.fim), evento.local];
  const recursos = evento.recursosOferecidos.map((recurso) => NOME_RECURSO[recurso].toLowerCase());
  if (recursos.length) partes.push(`Com ${recursos.join(', ')}`);
  return partes.join(' · ');
}
