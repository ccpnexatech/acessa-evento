/** O espaço do expositor: reservar e liberar estande, pedir e cancelar serviço. */
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import { validarQuantidade } from '../domain/feira.ts';
import { auditar, daParticipacao, participacaoVisivel } from './base.ts';
import type { Linha } from './modelos.ts';
import type { DependenciasFeira } from './portas.ts';

export async function reservarEstande(dependencias: DependenciasFeira, pessoaId: string, id: string, estandeId: string): Promise<void> {
  const participacao = await participacaoVisivel(dependencias, pessoaId, id);
  const estande = exigirUuid(estandeId, 'Estande');
  if (!(await dependencias.repositorio.reservar(pessoaId, estande, participacao.id))) {
    throw new ErroDominio('conflito', 'Este estande acabou de ser reservado. Escolha outro.');
  }
  await auditar(dependencias, pessoaId, 'estande.reservar', { ...daParticipacao(participacao), estandeId: estande });
}

export async function liberarEstande(dependencias: DependenciasFeira, pessoaId: string, id: string, estandeId: string): Promise<void> {
  const participacao = await participacaoVisivel(dependencias, pessoaId, id);
  const estande = exigirUuid(estandeId, 'Estande');
  if (!(await dependencias.repositorio.liberar(pessoaId, estande))) {
    throw new ErroDominio('regra', 'Este estande não pode ser liberado por você. Estande vendido só a organização libera.');
  }
  await auditar(dependencias, pessoaId, 'estande.liberar', { ...daParticipacao(participacao), estandeId: estande });
}

export async function pedirServico(dependencias: DependenciasFeira, pessoaId: string, id: string, servicoId: string, corpo: unknown): Promise<Linha> {
  const quantidade = validarQuantidade(corpo);
  const participacao = await participacaoVisivel(dependencias, pessoaId, id);
  const pedido = await dependencias.repositorio.pedirServico(pessoaId, participacao, exigirUuid(servicoId, 'Serviço'), quantidade);
  await auditar(dependencias, pessoaId, 'servico.pedir', { ...daParticipacao(participacao), servicoId, quantidade });
  return pedido;
}

export async function cancelarPedido(dependencias: DependenciasFeira, pessoaId: string, id: string, servicoId: string): Promise<void> {
  const participacao = await participacaoVisivel(dependencias, pessoaId, id);
  if (!(await dependencias.repositorio.cancelarPedido(pessoaId, participacao.id, exigirUuid(servicoId, 'Serviço')))) {
    throw new ErroDominio('nao_encontrado', 'Pedido não encontrado.');
  }
  await auditar(dependencias, pessoaId, 'servico.cancelar', { ...daParticipacao(participacao), servicoId });
}
