/** Abrir inscrições, adiar e cancelar, avisando quem já tem ingresso. */
import { validarAdiamento, validarCancelamento } from '../domain/mudanca.ts';
import { diaPorExtenso, escrever, exigirEvento } from './base.ts';
import type { Abertura, DependenciasConducao } from './portas.ts';

export async function abrir(dependencias: DependenciasConducao, pessoaId: string, slug: string): Promise<{ situacao: Abertura }> {
  const evento = await exigirEvento(dependencias, pessoaId, slug);
  const situacao = await dependencias.repositorio.abrir(pessoaId, evento.id);
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'evento.abrir', dados: { eventoId: evento.id, situacao } });
  return { situacao };
}

export async function adiar(dependencias: DependenciasConducao, pessoaId: string, slug: string, corpo: unknown): Promise<{ avisados: number }> {
  const valores = validarAdiamento(corpo);
  const evento = await exigirEvento(dependencias, pessoaId, slug);
  await dependencias.repositorio.adiar(pessoaId, evento.id, valores);
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'evento.adiar', dados: { eventoId: evento.id } });
  const destinos = await dependencias.repositorio.emails(pessoaId, evento.id, null);
  const avisados = await escrever(dependencias, destinos, `${evento.nome} mudou de dia`, [
    `${evento.nome} agora é ${diaPorExtenso(String(valores['inicio']))}.`, `Motivo: ${String(valores['motivo'])}`, '',
    'O seu ingresso já vale para o novo dia: não precisa fazer nada.',
    'Se não puder ir, abra o ingresso no Picote e toque em "Não posso ir".',
  ]);
  return { avisados };
}

export async function cancelar(dependencias: DependenciasConducao, pessoaId: string, slug: string, corpo: unknown): Promise<{ avisados: number }> {
  const motivo = String(validarCancelamento(corpo)['motivo']);
  const evento = await exigirEvento(dependencias, pessoaId, slug);
  await dependencias.repositorio.cancelar(pessoaId, evento.id, motivo);
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'evento.cancelar', dados: { eventoId: evento.id } });
  const destinos = await dependencias.repositorio.emails(pessoaId, evento.id, null);
  const avisados = await escrever(dependencias, destinos, `${evento.nome} foi cancelado`, [
    `${evento.nome}, que seria ${diaPorExtenso(evento.inicio)}, não vai mais acontecer.`, `Motivo: ${motivo}`, '',
    'Você não precisa fazer nada.',
  ]);
  return { avisados };
}
