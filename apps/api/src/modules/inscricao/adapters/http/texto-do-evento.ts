/** Textos da página pública do evento: nomes dos recursos, período e resumo. */
import { periodo } from '../../../../shared/pagina/texto.ts';
import type { DetalheEvento, RecursoEvento } from '../../domain/inscricao.ts';

export { escapar, periodo } from '../../../../shared/pagina/texto.ts';

/** Esquema do app (apps/mobile/app.json). */
export const ESQUEMA_APP = 'acessaevento';

export const NOME_RECURSO: Readonly<Record<RecursoEvento, string>> = {
  libras: 'Intérprete de Libras',
  legenda: 'Legenda ao vivo',
  audiodescricao: 'Audiodescrição',
  acesso_sem_degraus: 'Acesso sem degraus',
  banheiro_acessivel: 'Banheiro acessível',
  lugar_calmo: 'Lugar calmo',
};

/** Resumo de uma linha para a prévia do link. */
export function resumoDoEvento(evento: DetalheEvento): string {
  const partes = [periodo(evento.inicio, evento.fim), evento.local];
  const recursos = evento.recursosOferecidos.map((recurso) => NOME_RECURSO[recurso].toLowerCase());
  if (recursos.length) partes.push(`Com ${recursos.join(', ')}`);
  return partes.join(' · ');
}
