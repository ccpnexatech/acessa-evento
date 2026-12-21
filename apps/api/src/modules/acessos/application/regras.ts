/** Regras de zona e exceções pessoais: quem entra onde. */
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import { validarExcecao, validarRegras } from '../domain/acessos.ts';
import type { Regra } from '../domain/acessos.ts';
import { eventoDaEquipe } from './evento.ts';
import type { DependenciasAcessos } from './portas.ts';

export async function regrasDoEvento(dependencias: DependenciasAcessos, pessoaId: string, slug: string): Promise<{ regras: Regra[] }> {
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  return { regras: await dependencias.repositorio.regras(pessoaId, evento.id) };
}

export async function definirRegras(dependencias: DependenciasAcessos, pessoaId: string, slug: string, zonaId: string, corpo: unknown): Promise<void> {
  const regras = validarRegras(corpo);
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  const zona = exigirUuid(zonaId, 'Zona');
  if (!(await dependencias.repositorio.definirRegras(pessoaId, evento.id, zona, regras))) throw new ErroDominio('nao_encontrado', 'Zona não encontrada neste evento.');
  const categorias = regras.map((regra) => regra.categoria);
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'zona.regras', dados: { eventoId: evento.id, zonaId: zona, categorias } });
}

export async function definirExcecao(
  dependencias: DependenciasAcessos, pessoaId: string, slug: string, credencialId: string, zonaId: string, corpo: unknown,
): Promise<void> {
  const { efeito, motivo } = validarExcecao(corpo);
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  const [credencial, zona] = [exigirUuid(credencialId, 'Credencial'), exigirUuid(zonaId, 'Zona')];
  await dependencias.repositorio.definirExcecao(pessoaId, evento.id, credencial, zona, efeito, motivo);
  const dados = { eventoId: evento.id, credencialId: credencial, zonaId: zona, efeito, motivo };
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'credencial.excecao', dados });
}

export async function removerExcecao(dependencias: DependenciasAcessos, pessoaId: string, slug: string, credencialId: string, zonaId: string): Promise<void> {
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  const [credencial, zona] = [exigirUuid(credencialId, 'Credencial'), exigirUuid(zonaId, 'Zona')];
  if (!(await dependencias.repositorio.removerExcecao(pessoaId, evento.id, credencial, zona))) throw new ErroDominio('nao_encontrado', 'Exceção não encontrada.');
  const dados = { eventoId: evento.id, credencialId: credencial, zonaId: zona };
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'credencial.excecao_remover', dados });
}
