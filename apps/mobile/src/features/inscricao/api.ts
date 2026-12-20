/** Chamadas da inscrição sobre o Requisitor compartilhado. */
import type { Requisitor } from '../../shared/api/cliente';
import { buscaValida } from './modelo';
import type { DetalheEvento, FiltrosEventos, Ingresso, Metodo, MotivoMeia, RecursoPedido, ResumoEvento } from './modelo';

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
      const q = new URLSearchParams();
      if (filtros.recurso) q.set('recurso', filtros.recurso);
      if (filtros.tipo) q.set('tipo', filtros.tipo);
      const busca = buscaValida(filtros.busca);
      if (busca) q.set('q', busca);
      const consulta = q.toString();
      const r = await requisitar<{ eventos: ResumoEvento[] }>('GET', `/eventos${consulta ? `?${consulta}` : ''}`);
      return exigir(r.dados).eventos;
    },
    async evento(slug) {
      return exigir((await requisitar<DetalheEvento>('GET', `/eventos/${encodeURIComponent(slug)}`)).dados);
    },
    async inscrever(slug, chave, pedido) {
      const r = await requisitar<{ ingresso: Ingresso }>('POST', `/eventos/${encodeURIComponent(slug)}/inscricoes`, {
        corpo: pedido,
        cabecalhos: { 'idempotency-key': chave },
      });
      return exigir(r.dados).ingresso;
    },
    async ingressos() {
      return exigir((await requisitar<{ ingressos: Ingresso[] }>('GET', '/ingressos')).dados).ingressos;
    },
  };
}
