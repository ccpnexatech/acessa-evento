/** O que todo caso de uso da feira confere antes: o evento, a participação do parceiro, e como audita. */
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import type { EventoFeira, Participacao } from './modelos.ts';
import type { DependenciasFeira } from './portas.ts';

/** Mesmo contexto de cifra do e-mail da conta: o índice do convite tem de bater com o da pessoa. */
export const CONTEXTO_EMAIL = 'pessoa.email';

export async function eventoDaFeira(dependencias: DependenciasFeira, pessoaId: string, slug: string): Promise<EventoFeira> {
  const evento = await dependencias.repositorio.evento(pessoaId, slug);
  if (!evento) throw new ErroDominio('nao_encontrado', 'Evento não encontrado.');
  return evento;
}

/** A participação do parceiro, se a pessoa a enxerga (membro do parceiro ou organização). */
export async function participacaoVisivel(dependencias: DependenciasFeira, pessoaId: string, id: string): Promise<Participacao> {
  const participacao = await dependencias.repositorio.participacao(pessoaId, exigirUuid(id, 'Parceiro'));
  if (!participacao) throw new ErroDominio('nao_encontrado', 'Parceiro não encontrado.');
  return participacao;
}

export const auditar = (dependencias: DependenciasFeira, atorId: string, acao: string, dados: Record<string, unknown>): Promise<void> =>
  dependencias.auditoria.registrar({ atorId, acao, dados });

/** Os dados de auditoria que identificam a participação. */
export const daParticipacao = (participacao: Participacao) => ({ eventoId: participacao.evento.id, parceiroEventoId: participacao.id });
