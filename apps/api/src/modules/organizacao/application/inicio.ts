/** Ponto de partida do organizador: o que a pessoa organiza, os convites dela e a criação da organização. */
import { validarOrganizacao } from '../domain/organizacao.ts';
import type { ConvitePendente } from './modelos.ts';
import type { DependenciasOrganizacao } from './portas.ts';

/** O que a pessoa organiza e os convites esperando resposta. */
export async function inicio(dependencias: DependenciasOrganizacao, pessoaId: string) {
  const { repositorio } = dependencias;
  const [organizacoes, eventos, convites] = await Promise.all([
    repositorio.organizacoes(pessoaId), repositorio.eventos(pessoaId), repositorio.convitesPendentes(pessoaId),
  ]);
  return { organizacoes, eventos, convites };
}

export async function criarOrganizacao(dependencias: DependenciasOrganizacao, pessoaId: string, corpo: unknown): Promise<{ id: string }> {
  const id = await dependencias.repositorio.criarOrganizacao(pessoaId, validarOrganizacao(corpo));
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'organizacao.criar', dados: { organizacaoId: id } });
  return { id };
}

export const convitesPendentes = (dependencias: DependenciasOrganizacao, pessoaId: string): Promise<ConvitePendente[]> =>
  dependencias.repositorio.convitesPendentes(pessoaId);
