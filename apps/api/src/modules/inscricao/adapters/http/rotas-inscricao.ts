/**
 * Rotas de descoberta, inscrição e ingressos.
 * POST de inscrição exige Idempotency-Key: repetir a mesma chave devolve o
 * mesmo resultado (200) em vez de criar outra cobrança (201).
 */
import type { Roteador } from '../../../../shared/http/roteador.ts';
import { ErroHttp } from '../../../../shared/http/tipos.ts';
import type { Requisicao, Resposta } from '../../../../shared/http/tipos.ts';
import { ErroInscricao } from '../../domain/inscricao.ts';
import type { CodigoErroInscricao } from '../../domain/inscricao.ts';
import type { InscricaoServico } from '../../application/casos-de-uso.ts';
import type { Identificacao } from '../../../programacao/adapters/http/rotas-programacao.ts';
import { paginaDoEvento, paginaSemEvento } from './pagina-evento.ts';

const STATUS: Readonly<Record<CodigoErroInscricao, number>> = {
  evento_inexistente: 404,
  tipo_inexistente: 422,
  dados_invalidos: 422,
  chave_invalida: 400,
  inscricoes_fechadas: 409,
  esgotado: 409,
  ja_inscrito: 409,
  pagamento_recusado: 402,
};

function traduzir(manipular: (requisicao: Requisicao) => Promise<Resposta>) {
  return async (requisicao: Requisicao): Promise<Resposta> => {
    try {
      return await manipular(requisicao);
    } catch (erro) {
      if (erro instanceof ErroInscricao) throw new ErroHttp(STATUS[erro.codigo], erro.codigo, erro.message);
      throw erro;
    }
  };
}

export function registrarRotasInscricao(roteador: Roteador, servico: InscricaoServico, id: Identificacao): void {
  roteador
    .registrar('GET', '/eventos', traduzir(async (requisicao) => ({
      status: 200,
      cabecalhos: { 'cache-control': 'public, max-age=60' },
      corpo: { eventos: await servico.eventos({ recurso: requisicao.consulta.get('recurso'), tipo: requisicao.consulta.get('tipo'), busca: requisicao.consulta.get('q') }) },
    })))
    .registrar('GET', '/eventos/:slug', traduzir(async (requisicao) => {
      const pessoa = await id.opcional(requisicao);
      // Vagas mudam a todo momento: nada de cache aqui.
      return { status: 200, cabecalhos: { 'cache-control': 'no-store' }, corpo: await servico.evento(requisicao.parametros['slug'] ?? '', pessoa?.pessoaId ?? null) };
    }))
    // Link de compartilhar (ADR 0047): página para gente e para a prévia do WhatsApp.
    .registrar('GET', '/e/:slug', async (requisicao) => {
      try {
        const e = await servico.evento(requisicao.parametros['slug'] ?? '', null);
        return { status: 200, cabecalhos: { 'cache-control': 'public, max-age=300' }, html: paginaDoEvento(e) };
      } catch (erro) {
        if (erro instanceof ErroInscricao) return { status: 404, html: paginaSemEvento() };
        throw erro;
      }
    })
    .registrar('POST', '/eventos/:slug/inscricoes', traduzir(async (requisicao) => {
      const { pessoaId } = await id.exigir(requisicao);
      const r = await servico.inscrever(pessoaId, requisicao.parametros['slug'] ?? '', requisicao.cabecalhos['idempotency-key'], requisicao.corpo);
      return { status: r.novo ? 201 : 200, corpo: { pedido: r.pedido, ingresso: r.ingresso } };
    }))
    .registrar('GET', '/ingressos', traduzir(async (requisicao) => {
      const { pessoaId } = await id.exigir(requisicao);
      return { status: 200, cabecalhos: { 'cache-control': 'private, no-store' }, corpo: { ingressos: await servico.ingressos(pessoaId) } };
    }));
}
