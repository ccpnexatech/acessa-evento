/** Contratos da organização: listar, criar e alterar o rascunho. */
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import { validarAlteracaoDeContrato, validarNovoContrato } from '../domain/feira.ts';
import { auditar, eventoDaFeira } from './base.ts';
import type { DependenciasFeira } from './portas.ts';

export async function contratosDoEvento(dependencias: DependenciasFeira, pessoaId: string, slug: string) {
  const evento = await eventoDaFeira(dependencias, pessoaId, slug);
  return { contratos: await dependencias.repositorio.contratos(pessoaId, evento.id) };
}

export async function criarContrato(dependencias: DependenciasFeira, pessoaId: string, slug: string, corpo: unknown): Promise<{ id: string }> {
  const dados = validarNovoContrato(corpo);
  const evento = await eventoDaFeira(dependencias, pessoaId, slug);
  const criado = await dependencias.repositorio.criarContrato(pessoaId, evento.id, dados);
  if (criado === 'modelo_inexistente') throw new ErroDominio('dados_invalidos', 'Modelo: escolha um modelo da organização.');
  await auditar(dependencias, pessoaId, 'contrato.criar', { eventoId: evento.id, contratoId: criado.id, via: dados.via });
  return criado;
}

export async function alterarContrato(dependencias: DependenciasFeira, pessoaId: string, slug: string, id: string, corpo: unknown): Promise<void> {
  const valores = validarAlteracaoDeContrato(corpo);
  const evento = await eventoDaFeira(dependencias, pessoaId, slug);
  const contratoId = exigirUuid(id, 'Contrato');
  if (!(await dependencias.repositorio.alterarContrato(pessoaId, evento.id, contratoId, valores))) {
    throw new ErroDominio('nao_encontrado', 'Contrato não encontrado.');
  }
  await auditar(dependencias, pessoaId, 'contrato.alterar', { eventoId: evento.id, contratoId, campos: Object.keys(valores) });
}
