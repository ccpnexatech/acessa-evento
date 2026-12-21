/** Leituras que o leitor guardou sem internet e envia quando volta a ter conexão. */
import { validarLeituras } from '../domain/acessos.ts';
import type { SituacaoLeitura } from '../domain/acessos.ts';
import { PAPEIS_DE_PORTAO, eventoDaEquipe } from './evento.ts';
import type { DependenciasAcessos } from './portas.ts';

export async function sincronizarLeituras(
  dependencias: DependenciasAcessos, pessoaId: string, slug: string, corpo: unknown,
): Promise<{ id: string; situacao: SituacaoLeitura }[]> {
  const evento = await eventoDaEquipe(dependencias, pessoaId, slug, PAPEIS_DE_PORTAO);
  const lote = validarLeituras(corpo, dependencias.agoraMs());
  const { novas, situacao } = await dependencias.repositorio.registrar(pessoaId, evento.id, lote);
  for (const leitura of lote) {
    if (leitura.metodo === 'manual' && novas.includes(leitura.id)) {
      const { credencialId, ingressoId, pontoId, resultado } = leitura;
      await dependencias.auditoria.registrar({
        atorId: pessoaId, acao: 'leitura.manual', dados: { eventoId: evento.id, credencialId, ingressoId, pontoId, resultado },
      });
    }
  }
  // Cada ponto que mandou leituras acabou de falar com a API: vale como sincronização.
  const pontos = new Set(lote.map((leitura) => leitura.pontoId).filter((pontoId): pontoId is string => pontoId !== null));
  for (const pontoId of pontos) {
    await dependencias.repositorio.marcarSincronizado(pessoaId, pontoId).catch(() => undefined);
  }
  return lote.map((leitura) => ({ id: leitura.id, situacao: situacao.get(leitura.id) ?? 'ignorada' }));
}
