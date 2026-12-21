/** Chamadas da inscrição sobre o Requisitor compartilhado. */
import type { Requisitor } from '../../shared/api/cliente';
import { buscaValida } from './filtrosDaVitrine';
import type { DetalheEvento, Ingresso, ResumoEvento } from './modelo';
import type { MotivoMeia, RecursoPedido } from './vocabularioDaInscricao';
import type { FiltrosEventos } from './filtrosDaVitrine';
import type { Metodo } from './pagamento';

export interface PedidoInscricao {
  readonly tipoIngressoId: string;
  readonly recursos: readonly RecursoPedido[];
  readonly metodo: Metodo;
  readonly cartao?: { readonly numero: string };
  /** Só nos tipos de meia-entrada; a API recusa o pedido sem ele. */
  readonly motivoMeia?: MotivoMeia;
}

export interface ApiInscricao {
  eventos(filtros?: FiltrosEventos): Promise<ResumoEvento[]>;
  evento(slug: string): Promise<DetalheEvento>;
  /** A mesma chave em toda nova tentativa do mesmo pagamento: o servidor não cobra duas vezes. */
  inscrever(slug: string, chave: string, pedido: PedidoInscricao): Promise<Ingresso>;
  ingressos(): Promise<Ingresso[]>;
}

const exigir = <T>(dados: T | undefined): T => {
  if (dados === undefined) throw new Error('Resposta vazia do servidor.');
  return dados;
};

export function apiInscricao(requisitar: Requisitor): ApiInscricao {
  return {
    async eventos(filtros = {}) {
      const parametros = new URLSearchParams();
      if (filtros.recurso) parametros.set('recurso', filtros.recurso);
      if (filtros.tipo) parametros.set('tipo', filtros.tipo);
      const busca = buscaValida(filtros.busca);
      if (busca) parametros.set('q', busca);
      const consulta = parametros.toString();
      const respostaHttp = await requisitar<{ eventos: ResumoEvento[] }>('GET', `/eventos${consulta ? `?${consulta}` : ''}`);
      return exigir(respostaHttp.dados).eventos;
    },
    async evento(slug) {
      return exigir((await requisitar<DetalheEvento>('GET', `/eventos/${encodeURIComponent(slug)}`)).dados);
    },
    async inscrever(slug, chave, pedido) {
      const respostaHttp = await requisitar<{ ingresso: Ingresso }>('POST', `/eventos/${encodeURIComponent(slug)}/inscricoes`, {
        corpo: pedido,
        cabecalhos: { 'idempotency-key': chave },
      });
      return exigir(respostaHttp.dados).ingresso;
    },
    async ingressos() {
      return exigir((await requisitar<{ ingressos: Ingresso[] }>('GET', '/ingressos')).dados).ingressos;
    },
  };
}
