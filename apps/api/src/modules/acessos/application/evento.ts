/** O evento em que a pessoa atua, conferido antes de cada caso de uso do controle de acesso. */
import { ErroDominio } from '../../../shared/dominio/erro.ts';
import type { EventoAcessos } from './modelos.ts';
import type { DependenciasAcessos } from './portas.ts';

export const PAPEIS_DE_PORTAO = ['dono', 'admin', 'credenciamento', 'operacao'];

/** Com `papeis`, só passa quem tem um deles; sem, basta ser da equipe do evento. */
export async function eventoDaEquipe(
  dependencias: DependenciasAcessos, pessoaId: string, slug: string, papeis?: readonly string[],
): Promise<EventoAcessos> {
  const evento = await dependencias.repositorio.evento(pessoaId, slug);
  if (!evento || evento.papeis.length === 0) throw new ErroDominio('nao_encontrado', 'Evento não encontrado.');
  if (papeis && !evento.papeis.some((papel) => papeis.includes(papel))) {
    throw new ErroDominio('sem_permissao', 'Só a equipe de portão do evento pode fazer isso.');
  }
  return evento;
}
