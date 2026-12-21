/** Portas da inscrição (ADR 0007): pagamento, recibo, auditoria e assinatura do QR. */
import type { Metodo } from '../domain/inscricao.ts';
import type { Assinador } from '../../../shared/qr/token.ts';
import type { RepositorioInscricao } from './portas-de-dados.ts';

export type { NovaReserva, RepositorioInscricao } from './portas-de-dados.ts';

export interface Cobranca {
  /** A mesma chave devolve o mesmo resultado no provedor. */
  readonly chave: string;
  readonly valorCentavos: number;
  readonly metodo: Metodo;
  readonly cartao: { readonly numero: string } | null;
  readonly descricao: string;
}

/** Porta do provedor de pagamento (ADR 0007). Erro lançado = não sabemos o resultado. */
export interface ProvedorPagamento {
  cobrar(cobranca: Cobranca): Promise<{ readonly aprovado: boolean; readonly referencia: string }>;
}

export interface Recibo {
  readonly evento: string;
  readonly tipo: string;
  readonly valorCentavos: number;
  readonly metodo: Metodo;
  readonly pedidoId: string;
}

export interface NotificadorInscricao {
  recibo(pessoaId: string, recibo: Recibo): Promise<void>;
}

export interface AuditoriaInscricao {
  registrar(evento: { atorId: string | null; acao: string; dados?: Record<string, unknown> }): Promise<void>;
}

export interface DependenciasInscricao {
  readonly repositorio: RepositorioInscricao;
  readonly pagamento: ProvedorPagamento;
  readonly notificador: NotificadorInscricao;
  readonly auditoria: AuditoriaInscricao;
  /** Assina o QR do ingresso (ADR 0006). */
  readonly assinador: Assinador;
}
