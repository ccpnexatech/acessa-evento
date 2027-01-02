/** Casos de uso dos chamados (feature 15). O banco decide quem pode: com ingresso e no dia do evento, ou na equipe da portaria. */
import { classeDeFachada } from '../../../shared/dominio/ligado.ts';
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import { validarAcao, validarChamado, validarMensagem } from '../domain/chamados.ts';
import type { ChamadoDaEquipe, Mensagem, MeuChamado, RepositorioChamados } from './portas.ts';

export type * from './portas.ts';
export interface Situacao { readonly lugares: readonly string[]; readonly chamado: MeuChamado | null; readonly mensagens: readonly Mensagem[] }

async function exigirEvento(repositorio: RepositorioChamados, pessoaId: string, slug: string): Promise<string> {
  const eventoId = await repositorio.eventoId(pessoaId, slug);
  if (!eventoId) throw new ErroDominio('nao_encontrado', 'Evento não encontrado.');
  return eventoId;
}

async function meu(repositorio: RepositorioChamados, pessoaId: string, slug: string): Promise<Situacao> {
  const eventoId = await exigirEvento(repositorio, pessoaId, slug);
  const [chamado, lugares] = [await repositorio.meu(pessoaId, eventoId), await repositorio.lugares(pessoaId, eventoId)];
  return { lugares, chamado, mensagens: chamado ? await repositorio.mensagens(pessoaId, chamado.id) : [] };
}

async function chamar(repositorio: RepositorioChamados, pessoaId: string, slug: string, corpo: unknown): Promise<Situacao> {
  const { lugar, ajudas } = validarChamado(corpo);
  await repositorio.chamar(pessoaId, await exigirEvento(repositorio, pessoaId, slug), lugar, ajudas);
  return meu(repositorio, pessoaId, slug);
}

async function escrever(repositorio: RepositorioChamados, pessoaId: string, slug: string, corpo: unknown): Promise<Situacao> {
  const texto = validarMensagem(corpo);
  await repositorio.escrever(pessoaId, await exigirEvento(repositorio, pessoaId, slug), texto);
  return meu(repositorio, pessoaId, slug);
}

const encerrar = async (repositorio: RepositorioChamados, pessoaId: string, slug: string): Promise<void> =>
  repositorio.encerrar(pessoaId, await exigirEvento(repositorio, pessoaId, slug));

const doEvento = async (repositorio: RepositorioChamados, pessoaId: string, slug: string): Promise<{ chamados: ChamadoDaEquipe[] }> =>
  ({ chamados: await repositorio.doEvento(pessoaId, await exigirEvento(repositorio, pessoaId, slug)) });

const mensagens = async (repositorio: RepositorioChamados, pessoaId: string, id: string): Promise<{ mensagens: Mensagem[] }> =>
  ({ mensagens: await repositorio.mensagens(pessoaId, exigirUuid(id, 'Chamado')) });

const atender = async (repositorio: RepositorioChamados, pessoaId: string, id: string, corpo: unknown): Promise<void> =>
  repositorio.atender(pessoaId, exigirUuid(id, 'Chamado'), validarAcao(corpo));

async function responder(repositorio: RepositorioChamados, pessoaId: string, id: string, corpo: unknown): Promise<{ mensagens: Mensagem[] }> {
  await repositorio.responder(pessoaId, exigirUuid(id, 'Chamado'), validarMensagem(corpo));
  return mensagens(repositorio, pessoaId, id);
}

const CASOS = { meu, chamar, escrever, encerrar, doEvento, mensagens, atender, responder };

export class ChamadosServico extends classeDeFachada<RepositorioChamados, typeof CASOS>(CASOS) {}
