/** Credenciais: listar, emitir para um e-mail, revogar e as da própria pessoa. */
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import { emitirToken, validadeDoEvento } from '../../../shared/qr/token.ts';
import { validarEmailDeConvite } from '../../organizacao/domain/organizacao.ts';
import { validarEmissao, validarMotivo } from '../domain/acessos.ts';
import { PAPEIS_DE_PORTAO, eventoDaEquipe } from './evento.ts';
import type { DependenciasAcessos } from './portas.ts';

const CONTEXTO_EMAIL = 'pessoa.email';

export async function credenciaisDoEvento(dependencias: DependenciasAcessos, pessoaId: string, slug: string) {
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug, PAPEIS_DE_PORTAO);
  const [credenciais, excecoes] = await Promise.all([
    dependencias.repositorio.credenciais(pessoaId, evento.id),
    dependencias.repositorio.excecoes(pessoaId, evento.id),
  ]);
  return { credenciais, excecoes };
}

/** Emite credencial para um e-mail; se a pessoa ainda não tem conta, ela é criada e completa o cadastro ao entrar. */
export async function emitirCredencial(dependencias: DependenciasAcessos, pessoaId: string, slug: string, corpo: unknown): Promise<{ id: string }> {
  const { emailBruto, categoria } = validarEmissao(corpo);
  const email = validarEmailDeConvite(emailBruto);
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  const { protecao, repositorio } = dependencias;
  const alvo = await repositorio.garantirPessoa(pessoaId, protecao.cifrar(email, CONTEXTO_EMAIL), protecao.indice(email, CONTEXTO_EMAIL));
  const id = await repositorio.emitir(pessoaId, evento.id, alvo, categoria);
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'credencial.emitir', dados: { eventoId: evento.id, credencialId: id, categoria } });
  return { id };
}

export async function revogarCredencial(dependencias: DependenciasAcessos, pessoaId: string, slug: string, credencialId: string, corpo: unknown): Promise<void> {
  const motivo = validarMotivo(corpo);
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  const id = exigirUuid(credencialId, 'Credencial');
  if (!(await dependencias.repositorio.revogar(pessoaId, evento.id, id, motivo))) {
    throw new ErroDominio('nao_encontrado', 'Credencial não encontrada, já cancelada ou você não pode cancelá-la.');
  }
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'credencial.revogar', dados: { eventoId: evento.id, credencialId: id, motivo } });
}

/** Credenciais da própria pessoa, cada uma com o QR assinado que funciona sem internet. */
export async function minhasCredenciais(dependencias: DependenciasAcessos, pessoaId: string) {
  const credenciais = await dependencias.repositorio.minhas(pessoaId);
  return {
    credenciais: credenciais.map((credencial) => {
      const alvo = credencial.ingressoId ? { i: credencial.ingressoId } : { c: credencial.id };
      const conteudo = { ...alvo, e: credencial.evento.id, x: validadeDoEvento(credencial.evento.fim) };
      return { ...credencial, qr: credencial.revogada ? null : emitirToken(conteudo, dependencias.assinador) };
    }),
  };
}
