/** Convites para a equipe do evento ou da organização: convidar, cancelar e aceitar. */
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import { PAPEIS_EVENTO, PAPEIS_ORGANIZACAO, validarConvite } from '../domain/organizacao.ts';
import { convidar } from './convidar.ts';
import { eventoDaEquipe } from './evento.ts';
import type { DependenciasOrganizacao } from './portas.ts';

type ConviteCriado = Promise<{ id: string; expiraEm: string }>;

export async function convidarParaEvento(dependencias: DependenciasOrganizacao, pessoaId: string, slug: string, corpo: unknown): ConviteCriado {
  const dados = validarConvite(corpo, PAPEIS_EVENTO);
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  const alvo = { organizacaoId: evento.organizacaoId, eventoId: evento.id };
  return convidar(dependencias, pessoaId, dados, alvo, { organizacao: evento.organizacao, evento: evento.nome });
}

export async function convidarParaOrganizacao(dependencias: DependenciasOrganizacao, pessoaId: string, organizacaoId: string, corpo: unknown): ConviteCriado {
  const dados = validarConvite(corpo, PAPEIS_ORGANIZACAO);
  const organizacao = await dependencias.repositorio.organizacao(pessoaId, exigirUuid(organizacaoId, 'Organização'));
  if (!organizacao) throw new ErroDominio('nao_encontrado', 'Organização não encontrada.');
  const alvo = { organizacaoId: organizacao.id, eventoId: null };
  return convidar(dependencias, pessoaId, dados, alvo, { organizacao: organizacao.nome, evento: null });
}

export async function revogarConvite(dependencias: DependenciasOrganizacao, pessoaId: string, id: string): Promise<void> {
  const conviteId = exigirUuid(id, 'Convite');
  if (!(await dependencias.repositorio.revogarConvite(pessoaId, conviteId))) {
    throw new ErroDominio('nao_encontrado', 'Convite não encontrado, já respondido ou você não pode cancelá-lo.');
  }
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'convite.revogar', dados: { conviteId } });
}

export async function aceitarConvite(dependencias: DependenciasOrganizacao, pessoaId: string, id: string): Promise<void> {
  const conviteId = exigirUuid(id, 'Convite');
  if (!(await dependencias.repositorio.aceitarConvite(pessoaId, conviteId))) {
    throw new ErroDominio('regra', 'Este convite não vale mais. Peça um novo a quem convidou.');
  }
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'convite.aceitar', dados: { conviteId } });
}
