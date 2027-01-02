/** Pedido, ingresso e os dados que a pessoa envia na inscrição. */
import type { Metodo, MotivoMeia, RecursoPedido, StatusPedido } from './vocabulario.ts';

export interface Pedido {
  readonly id: string;
  readonly status: StatusPedido;
  readonly metodo: Metodo;
  readonly valorCentavos: number;
  readonly tipoIngressoId: string;
  readonly eventoId: string;
}

export interface IngressoSalvo {
  readonly id: string;
  readonly eventoId: string;
  readonly evento: { readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string; readonly local: string;
    readonly tipo?: string; readonly arte?: string | null; readonly situacao?: 'confirmado' | 'adiado' | 'cancelado' };
  readonly tipo: string;
  readonly nome: string | null;
  readonly emitidoEm: string;
  /** Primeiro check-in (o que vale), para o app mostrar "Check-in feito". */
  readonly valorCentavos?: number;
  readonly checkin: { readonly em: string; readonly portao: string } | null;
}

/** O ingresso como o app recebe: com o QR assinado, que funciona sem internet. */
export interface Ingresso extends Omit<IngressoSalvo, 'eventoId'> {
  readonly qr: string;
}

export interface DadosInscricao {
  readonly tipoIngressoId: string;
  readonly recursos: readonly RecursoPedido[];
  readonly metodo: Metodo;
  /** Só existe no caminho até o provedor; nunca é guardado nem registrado em log. */
  readonly cartao: { readonly numero: string } | null;
  /** Declarado na compra de meia-entrada; nulo nos outros ingressos. */
  readonly motivoMeia: MotivoMeia | null;
}
