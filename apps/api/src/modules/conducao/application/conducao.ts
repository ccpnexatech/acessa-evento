/** Casos de uso de quem conduz o evento: abrir, adiar, cancelar, quem vai e números da semana (feature 13). */
import { classeDeFachada } from '../../../shared/dominio/ligado.ts';
import { exigirUuid } from '../../../shared/dominio/erro.ts';
import { diaPorExtenso, escrever, exigirEvento } from './base.ts';
import { abrir, adiar, cancelar } from './mudancas.ts';
import type { DependenciasConducao, NumerosDaSemana, PessoaDoEvento } from './portas.ts';

export type * from './portas.ts';

async function pessoas(
  dependencias: DependenciasConducao, pessoaId: string, slug: string, procura: string | null,
): Promise<{ pessoas: PessoaDoEvento[] }> {
  const evento = await exigirEvento(dependencias, pessoaId, slug);
  const texto = procura?.replace(/[%_\\]/g, '').trim() || null;
  return { pessoas: await dependencias.repositorio.pessoas(pessoaId, evento.id, texto) };
}

async function devolver(dependencias: DependenciasConducao, pessoaId: string, id: string): Promise<{ devolvidoCentavos: number }> {
  const devolvidoCentavos = await dependencias.repositorio.devolver(pessoaId, exigirUuid(id, 'Ingresso'));
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'ingresso.devolver', dados: { ingressoId: id, devolvidoCentavos } });
  await dependencias.avisarChamados();
  return { devolvidoCentavos };
}

/** Manda de novo o caminho até o ingresso. O QR não vai por e-mail: ele só abre com a conta da pessoa. */
async function reenviar(dependencias: DependenciasConducao, pessoaId: string, slug: string, id: string): Promise<{ avisados: number }> {
  const evento = await exigirEvento(dependencias, pessoaId, slug);
  const destinos = await dependencias.repositorio.emails(pessoaId, evento.id, exigirUuid(id, 'Ingresso'));
  const avisados = await escrever(dependencias, destinos, `Seu ingresso para ${evento.nome}`, [
    `Você tem ingresso para ${evento.nome}, ${diaPorExtenso(evento.inicio)}, em ${evento.local}.`, '',
    'Para mostrar na entrada, abra o Picote, entre com este mesmo e-mail e toque em Ingressos.',
  ]);
  return { avisados };
}

const semana = async (dependencias: DependenciasConducao, pessoaId: string, slug: string): Promise<NumerosDaSemana> =>
  dependencias.repositorio.semana(pessoaId, (await exigirEvento(dependencias, pessoaId, slug)).id);

const CASOS = { abrir, adiar, cancelar, pessoas, devolver, reenviar, semana };

export class ConducaoServico extends classeDeFachada<DependenciasConducao, typeof CASOS>(CASOS) {}
