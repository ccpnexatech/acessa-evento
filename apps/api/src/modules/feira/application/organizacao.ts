/** A feira vista pela organização (parceiros, montagens, pedidos) e a lista pública de expositores. */
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import { validarAnalise, validarSituacaoDoPedido } from '../domain/feira.ts';
import { auditar, eventoDaFeira } from './base.ts';
import type { DependenciasFeira } from './portas.ts';

export async function feiraDoEvento(dependencias: DependenciasFeira, pessoaId: string, slug: string) {
  const evento = await eventoDaFeira(dependencias, pessoaId, slug);
  return { parceiros: await dependencias.repositorio.parceirosDoEvento(pessoaId, evento.id) };
}

export async function analisarMontagem(dependencias: DependenciasFeira, pessoaId: string, slug: string, participacaoId: string, corpo: unknown): Promise<void> {
  const { aprovar, observacao } = validarAnalise(corpo);
  const evento = await eventoDaFeira(dependencias, pessoaId, slug);
  const id = exigirUuid(participacaoId, 'Parceiro');
  if (!(await dependencias.repositorio.analisarMontagem(pessoaId, id, aprovar, observacao))) {
    throw new ErroDominio('regra', 'Esta montagem não está em análise, ou você não pode analisá-la.');
  }
  await auditar(dependencias, pessoaId, 'montagem.analisar', { eventoId: evento.id, parceiroEventoId: id, aprovar });
}

export async function situacaoDoPedido(dependencias: DependenciasFeira, pessoaId: string, slug: string, pedidoId: string, corpo: unknown): Promise<void> {
  const situacao = validarSituacaoDoPedido(corpo);
  const evento = await eventoDaFeira(dependencias, pessoaId, slug);
  const id = exigirUuid(pedidoId, 'Pedido');
  if (!(await dependencias.repositorio.situacaoDoPedido(pessoaId, evento.id, id, situacao))) throw new ErroDominio('nao_encontrado', 'Pedido não encontrado.');
  await auditar(dependencias, pessoaId, 'servico.situacao', { eventoId: evento.id, pedidoId: id, situacao });
}

export async function expositores(dependencias: DependenciasFeira, pessoaId: string | null, slug: string) {
  const lista = await dependencias.repositorio.expositores(pessoaId, slug);
  if (!lista) throw new ErroDominio('nao_encontrado', 'Evento não encontrado.');
  return lista;
}
