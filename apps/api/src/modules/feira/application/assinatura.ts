/** O caminho do contrato depois do rascunho: enviar, cancelar, assinar, e os contratos de quem é contratado. */
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import { validarReferencia } from '../domain/feira.ts';
import { auditar } from './base.ts';
import type { DependenciasFeira } from './portas.ts';

const RECUSA = {
  enviar: 'Só um rascunho pode ser enviado.',
  cancelar: 'Contrato assinado não pode ser cancelado por aqui.',
} as const;

async function mudar(dependencias: DependenciasFeira, pessoaId: string, id: string, acao: 'enviar' | 'cancelar'): Promise<void> {
  const contratoId = exigirUuid(id, 'Contrato');
  const { repositorio } = dependencias;
  const feito = acao === 'enviar' ? await repositorio.enviarContrato(pessoaId, contratoId) : await repositorio.cancelarContrato(pessoaId, contratoId);
  if (!feito) throw new ErroDominio('regra', RECUSA[acao]);
  await auditar(dependencias, pessoaId, `contrato.${acao}`, { contratoId });
}

export const enviarContrato = (dependencias: DependenciasFeira, pessoaId: string, id: string): Promise<void> =>
  mudar(dependencias, pessoaId, id, 'enviar');

export const cancelarContrato = (dependencias: DependenciasFeira, pessoaId: string, id: string): Promise<void> =>
  mudar(dependencias, pessoaId, id, 'cancelar');

/** Aceite no app por quem contrata (sem protocolo) ou registro da organização (com protocolo). O banco confere quem pode cada um. */
export async function assinarContrato(dependencias: DependenciasFeira, pessoaId: string, id: string, corpo: unknown, comProtocolo: boolean): Promise<void> {
  const referencia = comProtocolo ? validarReferencia(corpo) : null;
  const contratoId = exigirUuid(id, 'Contrato');
  if (!(await dependencias.repositorio.assinarContrato(pessoaId, contratoId, referencia))) {
    throw new ErroDominio('regra', 'Este contrato não está aguardando assinatura.');
  }
  await auditar(dependencias, pessoaId, 'contrato.assinar', { contratoId, via: comProtocolo ? 'registro' : 'aceite_no_app' });
}

export const meusContratos = async (dependencias: DependenciasFeira, pessoaId: string) =>
  ({ contratos: await dependencias.repositorio.meusContratos(pessoaId) });
