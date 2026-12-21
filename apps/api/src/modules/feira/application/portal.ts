/** O portal do expositor: as participações da pessoa e tudo o que ela vê do seu espaço. */
import { proximoNivel } from '../domain/feira.ts';
import { pendenciasDoExpositor } from '../domain/pendencias.ts';
import { participacaoVisivel } from './base.ts';
import type { Participacao } from './modelos.ts';
import type { DependenciasFeira } from './portas.ts';

export const portal = (dependencias: DependenciasFeira, pessoaId: string): Promise<Participacao[]> =>
  dependencias.repositorio.minhasParticipacoes(pessoaId);

/** Resumo calculado, estandes, marca, serviços, montagem, equipe, contratos e o que falta fazer. */
export async function espacoDoExpositor(dependencias: DependenciasFeira, pessoaId: string, id: string) {
  const participacao = await participacaoVisivel(dependencias, pessoaId, id);
  const repositorio = dependencias.repositorio;
  const [resumo, niveis, estandes, perfil, pedidos, montagem, equipe, contratos] = await Promise.all([
    repositorio.resumo(pessoaId, participacao.id), repositorio.niveis(pessoaId, participacao.evento.id),
    repositorio.estandesDe(pessoaId, participacao.id), repositorio.perfil(pessoaId, participacao.id),
    repositorio.pedidos(pessoaId, participacao.id), repositorio.montagem(pessoaId, participacao.id),
    repositorio.equipe(pessoaId, participacao.id), repositorio.contratosDe(pessoaId, participacao.id),
  ]);
  return {
    participacao,
    resumo: { ...resumo, proximoNivel: proximoNivel(resumo.investimentoCentavos, niveis) },
    niveis, estandes, perfil, pedidos, montagem, equipe, contratos,
    pendencias: pendenciasDoExpositor({ estandes, perfil, montagem, contratos }),
  };
}
