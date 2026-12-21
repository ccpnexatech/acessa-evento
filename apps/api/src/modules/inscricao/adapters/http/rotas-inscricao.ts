/**
 * Rotas de descoberta, inscrição e ingressos.
 * POST de inscrição exige Idempotency-Key: repetir a mesma chave devolve o
 * mesmo resultado (200) em vez de criar outra cobrança (201).
 */
import type { Roteador } from '../../../../shared/http/roteador.ts';
import { ErroInscricao } from '../../domain/inscricao.ts';
import type { InscricaoServico } from '../../application/casos-de-uso.ts';
import type { Identificacao } from '../../../programacao/adapters/http/rotas-programacao.ts';
import { paginaDoEvento, paginaSemEvento } from './pagina-evento.ts';
import { traduzir } from './traducao.ts';

const consultaDaVitrine = (consulta: URLSearchParams) =>
  ({ recurso: consulta.get('recurso'), tipo: consulta.get('tipo'), busca: consulta.get('q') });

export function registrarRotasInscricao(roteador: Roteador, servico: InscricaoServico, identificacao: Identificacao): void {
  roteador
    .registrar('GET', '/eventos', traduzir(async (requisicao) => ({
      status: 200,
      cabecalhos: { 'cache-control': 'public, max-age=60' },
      corpo: { eventos: await servico.eventos(consultaDaVitrine(requisicao.consulta)) },
    })))
    .registrar('GET', '/eventos/:slug', traduzir(async (requisicao) => {
      const pessoa = await identificacao.opcional(requisicao);
      // Vagas mudam a todo momento: nada de cache aqui.
      return { status: 200, cabecalhos: { 'cache-control': 'no-store' }, corpo: await servico.evento(requisicao.parametros['slug'] ?? '', pessoa?.pessoaId ?? null) };
    }))
    // Link de compartilhar (ADR 0047): página para gente e para a prévia do WhatsApp.
    .registrar('GET', '/e/:slug', async (requisicao) => {
      try {
        const evento = await servico.evento(requisicao.parametros['slug'] ?? '', null);
        return { status: 200, cabecalhos: { 'cache-control': 'public, max-age=300' }, html: paginaDoEvento(evento) };
      } catch (erro) {
        if (erro instanceof ErroInscricao) return { status: 404, html: paginaSemEvento() };
        throw erro;
      }
    })
    .registrar('POST', '/eventos/:slug/inscricoes', traduzir(async (requisicao) => {
      const { pessoaId } = await identificacao.exigir(requisicao);
      const resultado = await servico.inscrever(pessoaId, requisicao.parametros['slug'] ?? '', requisicao.cabecalhos['idempotency-key'], requisicao.corpo);
      return { status: resultado.novo ? 201 : 200, corpo: { pedido: resultado.pedido, ingresso: resultado.ingresso } };
    }))
    .registrar('GET', '/ingressos', traduzir(async (requisicao) => {
      const { pessoaId } = await identificacao.exigir(requisicao);
      return { status: 200, cabecalhos: { 'cache-control': 'private, no-store' }, corpo: { ingressos: await servico.ingressos(pessoaId) } };
    }));
}
