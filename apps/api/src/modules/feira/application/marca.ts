/** A marca e a equipe do expositor: perfil, montagem, convites e credenciais. */
import { exigirUuid } from '../../../shared/dominio/erro.ts';
import { textoDoConvite, validarEmailDeConvite } from '../../organizacao/domain/organizacao.ts';
import { validarMontagem, validarPerfil } from '../domain/feira.ts';
import { CONTEXTO_EMAIL, auditar, daParticipacao, participacaoVisivel } from './base.ts';
import type { Linha } from './modelos.ts';
import type { DependenciasFeira } from './portas.ts';

export async function salvarPerfil(dependencias: DependenciasFeira, pessoaId: string, id: string, corpo: unknown): Promise<void> {
  const valores = validarPerfil(corpo);
  const participacao = await participacaoVisivel(dependencias, pessoaId, id);
  await dependencias.repositorio.salvarPerfil(pessoaId, participacao, valores);
  await auditar(dependencias, pessoaId, 'perfil_expositor.salvar', { ...daParticipacao(participacao), publicado: valores['publicado'] });
}

export async function salvarMontagem(dependencias: DependenciasFeira, pessoaId: string, id: string, corpo: unknown): Promise<Linha> {
  const dados = validarMontagem(corpo);
  const participacao = await participacaoVisivel(dependencias, pessoaId, id);
  const montagem = await dependencias.repositorio.salvarMontagem(pessoaId, participacao, dados);
  await auditar(dependencias, pessoaId, 'montagem.salvar', { ...daParticipacao(participacao), tipo: dados.tipo });
  return montagem;
}

/** A organização convida o responsável; o responsável convida a própria equipe (a política do banco confere). */
export async function convidar(dependencias: DependenciasFeira, pessoaId: string, id: string, corpo: unknown): Promise<{ id: string; expiraEm: string }> {
  const campos = (corpo ?? {}) as Record<string, unknown>;
  const email = validarEmailDeConvite(campos['email']);
  const papel = campos['papel'] === 'responsavel' ? 'responsavel' : 'equipe';
  const participacao = await participacaoVisivel(dependencias, pessoaId, id);
  const { protecao } = dependencias;
  const convite = await dependencias.repositorio.convidar(
    pessoaId, participacao, protecao.cifrar(email, CONTEXTO_EMAIL), protecao.indice(email, CONTEXTO_EMAIL), papel);
  await auditar(dependencias, pessoaId, 'convite.criar', { ...daParticipacao(participacao), conviteId: convite.id, papeis: [papel] });
  const { evento, parceiro } = participacao;
  const { assunto, texto } = textoDoConvite({ organizacao: evento.organizacao, evento: evento.nome, parceiro, papeis: [papel] });
  await dependencias.enviarEmail(email, assunto, texto).catch(() => undefined);
  return convite;
}

export async function emitirCredencial(dependencias: DependenciasFeira, pessoaId: string, id: string, corpo: unknown): Promise<{ id: string }> {
  const alvo = exigirUuid(String((corpo as { pessoaId?: unknown } | null)?.pessoaId ?? ''), 'Pessoa');
  const participacao = await participacaoVisivel(dependencias, pessoaId, id);
  const credencialId = await dependencias.repositorio.emitirCredencial(pessoaId, participacao.id, alvo);
  await auditar(dependencias, pessoaId, 'credencial.emitir', { ...daParticipacao(participacao), credencialId, categoria: participacao.categoria });
  return { id: credencialId };
}
