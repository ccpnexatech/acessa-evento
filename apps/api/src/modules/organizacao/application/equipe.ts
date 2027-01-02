/** A equipe do evento: quem está, com quais papéis, e os convites em aberto. */
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import { DESCRICAO_DOS_PAPEIS, PAPEIS_EVENTO, validarMembro } from '../domain/organizacao.ts';
import { CONTEXTO_EMAIL } from './convidar.ts';
import { eventoDaEquipe } from './evento.ts';
import type { DependenciasOrganizacao } from './portas.ts';

export async function equipeDoEvento(dependencias: DependenciasOrganizacao, pessoaId: string, slug: string) {
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  const membros = await dependencias.repositorio.equipe(pessoaId, evento.id);
  // Convites só aparecem para quem pode convidar; para os outros a lista vem vazia pela RLS.
  const convites = (await dependencias.repositorio.convites(pessoaId, evento.id)).map((convite) => ({
    id: convite.id, email: dependencias.protecao.decifrar(convite.emailCifrado, CONTEXTO_EMAIL),
    nome: convite.nome, papeis: convite.papeis, expiraEm: convite.expiraEm, situacao: convite.situacao,
  }));
  return { membros, convites, papeis: PAPEIS_EVENTO.map((papel) => ({ papel, descricao: DESCRICAO_DOS_PAPEIS[papel] })) };
}

export async function definirMembro(dependencias: DependenciasOrganizacao, pessoaId: string, slug: string, alvoId: string, corpo: unknown): Promise<void> {
  const dados = validarMembro(corpo);
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  const alvo = exigirUuid(alvoId, 'Pessoa');
  await dependencias.repositorio.definirMembro(pessoaId, evento.id, alvo, dados);
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'equipe.definir', dados: { eventoId: evento.id, pessoaId: alvo, papeis: dados.papeis } });
}

export async function removerMembro(dependencias: DependenciasOrganizacao, pessoaId: string, slug: string, alvoId: string): Promise<void> {
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  const alvo = exigirUuid(alvoId, 'Pessoa');
  if (!(await dependencias.repositorio.removerMembro(pessoaId, evento.id, alvo))) {
    throw new ErroDominio('nao_encontrado', 'Pessoa não encontrada na equipe, ou você não pode removê-la.');
  }
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'equipe.remover', dados: { eventoId: evento.id, pessoaId: alvo } });
}
