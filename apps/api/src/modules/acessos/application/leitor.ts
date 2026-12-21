/** O que o leitor do portão usa: o pacote para decidir sem internet e a conferência da meia. */
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import { DOCUMENTO_DA_MEIA, validarConferencia } from '../domain/acessos.ts';
import { PAPEIS_DE_PORTAO, eventoDaEquipe } from './evento.ts';
import type { DependenciasAcessos } from './portas.ts';

/** Tudo o que o leitor precisa para decidir sem internet (ADR 0026). */
export async function pacoteDoLeitor(dependencias: DependenciasAcessos, pessoaId: string, slug: string) {
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug, PAPEIS_DE_PORTAO);
  const repositorio = dependencias.repositorio;
  const [credenciais, zonas, regras, excecoes, pontos, meias] = await Promise.all([
    repositorio.credenciais(pessoaId, evento.id), repositorio.zonas(pessoaId, evento.id), repositorio.regras(pessoaId, evento.id),
    repositorio.excecoes(pessoaId, evento.id), repositorio.pontos(pessoaId, evento.id), repositorio.meias(pessoaId, evento.id),
  ]);
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'acessos.pacote', dados: { eventoId: evento.id, credenciais: credenciais.length } });
  return {
    evento: { id: evento.id, slug: evento.slug, nome: evento.nome, inicio: evento.inicio, fim: evento.fim },
    chaves: [{ kid: dependencias.assinador.kid, publica: dependencias.assinador.chavePublica }],
    credenciais,
    zonas,
    regras,
    // O motivo da exceção fica na organização; o leitor só precisa do efeito.
    excecoes: excecoes.map(({ credencialId, zonaId, efeito }) => ({ credencialId, zonaId, efeito })),
    pontos,
    meias: meias.map((meia) => ({ ...meia, documento: DOCUMENTO_DA_MEIA[meia.motivo] ?? 'documento que comprove a meia-entrada' })),
    geradoEm: new Date(dependencias.agoraMs()).toISOString(),
  };
}

export async function conferirMeia(dependencias: DependenciasAcessos, pessoaId: string, slug: string, id: string, corpo: unknown): Promise<void> {
  const resultado = validarConferencia(corpo);
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug);
  const meiaId = exigirUuid(id, 'Declaração');
  if (!(await dependencias.repositorio.conferirMeia(pessoaId, evento.id, meiaId, resultado))) {
    throw new ErroDominio('nao_encontrado', 'Declaração de meia-entrada não encontrada, ou você não pode conferi-la.');
  }
  // O motivo é dado sensível: a auditoria guarda só que houve conferência e o resultado.
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'meia.conferir', dados: { eventoId: evento.id, resultado } });
}
