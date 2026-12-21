/** O evento visto pela equipe: criar, abrir o painel e alterar dados, tema e publicação. */
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import { validarAlteracaoDeEvento, validarNovoEvento } from '../domain/organizacao.ts';
import type { EventoDetalhe } from './modelos.ts';
import type { DependenciasOrganizacao } from './portas.ts';

export async function eventoDaEquipe(dependencias: DependenciasOrganizacao, pessoaId: string, slug: string): Promise<EventoDetalhe> {
  const evento = await dependencias.repositorio.evento(pessoaId, slug);
  if (!evento) throw new ErroDominio('nao_encontrado', 'Evento não encontrado.');
  if (evento.papeis.length === 0) throw new ErroDominio('sem_permissao', 'Você não faz parte da equipe deste evento.');
  return evento;
}

export async function criarEvento(
  dependencias: DependenciasOrganizacao, pessoaId: string, organizacaoId: string, corpo: unknown,
): Promise<{ id: string; slug: string }> {
  const valores = validarNovoEvento(corpo);
  const evento = await dependencias.repositorio.criarEvento(pessoaId, exigirUuid(organizacaoId, 'Organização'), valores);
  const dados = { eventoId: evento.id, demonstracao: valores['demonstracao'] === true };
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'evento.criar', dados });
  return evento;
}

/** Início do evento: dados, papéis de quem pergunta, checklist de prontidão e números. */
export async function painelDoEvento(dependencias: DependenciasOrganizacao, pessoaId: string, slug: string) {
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  const [prontidao, numeros] = await Promise.all([
    dependencias.repositorio.prontidao(pessoaId, evento.id),
    dependencias.repositorio.numeros(pessoaId, evento.id),
  ]);
  return { evento, prontidao, numeros };
}

const acaoDaAlteracao = (publicado: unknown): string =>
  publicado === undefined ? 'evento.alterar' : (publicado ? 'evento.publicar' : 'evento.despublicar');

export async function alterarEvento(dependencias: DependenciasOrganizacao, pessoaId: string, slug: string, corpo: unknown): Promise<void> {
  const { valores, tema } = validarAlteracaoDeEvento(corpo);
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  if (!(await dependencias.repositorio.alterarEvento(pessoaId, evento.id, valores, tema))) {
    throw new ErroDominio('sem_permissao', 'Só a administração do evento altera estes dados.');
  }
  const campos = [...Object.keys(valores), ...(tema ? ['tema'] : [])];
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: acaoDaAlteracao(valores['publicado']), dados: { eventoId: evento.id, campos } });
}
