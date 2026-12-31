/** Salvar, esperar vaga, denunciar e opinar: tudo sobre um evento que a pessoa enxerga. */
import { ErroDominio } from '../../../shared/dominio/erro.ts';
import { validarDenuncia, validarOpiniao } from '../domain/participacao.ts';
import { avisarChamados } from './espera.ts';
import type { DependenciasParticipacao, Relacao } from './portas.ts';

async function exigirEvento({ repositorio }: DependenciasParticipacao, pessoaId: string, slug: string): Promise<string> {
  const eventoId = await repositorio.eventoId(pessoaId, slug);
  if (!eventoId) throw new ErroDominio('nao_encontrado', 'Evento não encontrado.');
  return eventoId;
}

export const salvos = async ({ repositorio }: DependenciasParticipacao, pessoaId: string): Promise<{ salvos: string[] }> =>
  ({ salvos: await repositorio.salvos(pessoaId) });

export const salvar = async (dependencias: DependenciasParticipacao, pessoaId: string, slug: string): Promise<void> =>
  dependencias.repositorio.salvar(pessoaId, await exigirEvento(dependencias, pessoaId, slug));

export const esquecer = async (dependencias: DependenciasParticipacao, pessoaId: string, slug: string): Promise<void> =>
  dependencias.repositorio.esquecer(pessoaId, await exigirEvento(dependencias, pessoaId, slug));

export const relacao = async (dependencias: DependenciasParticipacao, pessoaId: string, slug: string): Promise<Relacao> =>
  dependencias.repositorio.relacao(pessoaId, await exigirEvento(dependencias, pessoaId, slug));

export async function entrarNaEspera(dependencias: DependenciasParticipacao, pessoaId: string, slug: string): Promise<Relacao> {
  const eventoId = await exigirEvento(dependencias, pessoaId, slug);
  await dependencias.repositorio.entrarNaEspera(pessoaId, eventoId);
  return dependencias.repositorio.relacao(pessoaId, eventoId);
}

export async function sairDaEspera(dependencias: DependenciasParticipacao, pessoaId: string, slug: string): Promise<void> {
  await dependencias.repositorio.sairDaEspera(pessoaId, await exigirEvento(dependencias, pessoaId, slug));
  await avisarChamados(dependencias);
}

export async function denunciar(dependencias: DependenciasParticipacao, pessoaId: string, slug: string, corpo: unknown): Promise<void> {
  const valores = validarDenuncia(corpo);
  const eventoId = await exigirEvento(dependencias, pessoaId, slug);
  await dependencias.repositorio.denunciar(pessoaId, eventoId, valores);
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'evento.denunciar', dados: { eventoId, motivo: valores['motivo'] } });
}

export async function opinar(dependencias: DependenciasParticipacao, pessoaId: string, slug: string, corpo: unknown): Promise<void> {
  const valores = validarOpiniao(corpo);
  await dependencias.repositorio.opinar(pessoaId, await exigirEvento(dependencias, pessoaId, slug), valores);
}
