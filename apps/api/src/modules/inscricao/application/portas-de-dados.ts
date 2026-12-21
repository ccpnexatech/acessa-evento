/** Porta de dados da inscrição: eventos, pedidos e ingressos. */
import type { DetalheEvento, FiltrosEventos, IngressoSalvo, Metodo, Pedido, RecursoPedido, ResumoEvento, StatusPedido } from '../domain/inscricao.ts';

export interface NovaReserva {
  readonly eventoId: string;
  readonly tipoIngressoId: string;
  readonly valorCentavos: number;
  readonly metodo: Metodo;
  readonly chave: string;
  readonly cartaoFinal: string | null;
  readonly recursos: readonly RecursoPedido[];
  readonly apagarAcessibilidadeApos: string;
  /** Declaração de meia-entrada gravada junto com o pedido (ADR 0027). */
  readonly motivoMeia?: string | null;
}

export interface RepositorioInscricao {
  eventos(filtros: FiltrosEventos): Promise<ResumoEvento[]>;
  evento(slug: string, pessoaId: string | null): Promise<DetalheEvento | null>;
  pedidoPorChave(pessoaId: string, chave: string): Promise<Pedido | null>;
  temIngresso(pessoaId: string, eventoId: string): Promise<boolean>;
  /** Prende uma vaga e cria o pedido pendente; 'esgotado' quando não há vaga. */
  reservar(pessoaId: string, reserva: NovaReserva): Promise<Pedido | 'esgotado'>;
  /** Grava o resultado; aprovado emite o ingresso, recusado devolve a vaga. */
  concluir(pessoaId: string, pedidoId: string, status: Exclude<StatusPedido, 'pendente'>, referencia: string): Promise<IngressoSalvo | null>;
  ingressoDoPedido(pessoaId: string, pedidoId: string): Promise<IngressoSalvo | null>;
  ingressos(pessoaId: string): Promise<IngressoSalvo[]>;
}
