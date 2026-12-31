/** Regras puras da inscrição em passos: ordem, validação, pedido e o que fazer quando o pagamento falha. */
import { ErroApi } from '../../shared/api/cliente';
import type { PedidoInscricao } from './api';
import type { Metodo } from './pagamento';
import type { MotivoMeia, RecursoPedido } from './vocabularioDaInscricao';
import type { TipoIngresso } from './modelo';

export type Passo = 'ingresso' | 'acessibilidade' | 'pagamento';

const PASSOS: readonly { readonly id: Passo; readonly nome: string }[] = [
  { id: 'ingresso', nome: 'Ingresso' },
  { id: 'acessibilidade', nome: 'Acessibilidade' },
  { id: 'pagamento', nome: 'Pagamento' },
];

/** Com um tipo de ingresso só, ele já vem escolhido. */
export const unicoTipo = (tipos: readonly TipoIngresso[]): TipoIngresso | undefined => (tipos.length === 1 && !tipos[0]?.esgotado ? tipos[0] : undefined);

/** Ingresso de graça pula o pagamento. */
export const passosDe = (tipo: TipoIngresso | null): typeof PASSOS => (tipo?.precoCentavos === 0 ? PASSOS.slice(0, 2) : PASSOS);

/** "Marina, você vai!": só o primeiro nome, como quem chama. */
export const fraseDaConquista = (nome: string | null): string => (nome?.trim() ? `${nome.trim().split(/\s+/)[0]}, você vai!` : 'Você vai!');

export const ehMeia = (tipo: TipoIngresso | null): boolean => tipo?.modalidade === 'meia';

export function erroDoIngresso(tipo: TipoIngresso | null, motivo: MotivoMeia | null): string | null {
  if (!tipo) return 'Escolha um tipo de ingresso.';
  if (ehMeia(tipo) && !motivo) return 'Diga por que você tem direito à meia-entrada.';
  return null;
}

interface Escolhas {
  readonly tipo: TipoIngresso;
  readonly motivo: MotivoMeia | null;
  readonly recursos: readonly RecursoPedido[];
  readonly metodo: Metodo;
  readonly cartao: string;
}

export function pedidoDeInscricao({ tipo, motivo, recursos, metodo, cartao }: Escolhas): PedidoInscricao {
  return {
    tipoIngressoId: tipo.id,
    recursos,
    metodo,
    ...(ehMeia(tipo) && motivo ? { motivoMeia: motivo } : {}),
    ...(metodo === 'cartao' ? { cartao: { numero: cartao.replace(/\D/g, '') } } : {}),
  };
}

/** Sem internet a chave fica guardada, para a nova tentativa não cobrar duas vezes. */
export interface DesfechoDaFalha {
  readonly mensagem: string;
  readonly guardarChave: boolean;
  readonly esgotou: boolean;
}

export function desfechoDaFalha(falha: unknown): DesfechoDaFalha {
  if (falha instanceof ErroApi && falha.status === 0) {
    return { mensagem: 'Sem internet. Seu pedido está guardado: toque de novo quando a conexão voltar. Não cobramos duas vezes.', guardarChave: true, esgotou: false };
  }
  const mensagem = falha instanceof ErroApi ? falha.message : 'Algo deu errado. Tente de novo.';
  return { mensagem, guardarChave: false, esgotou: falha instanceof ErroApi && falha.codigo === 'esgotado' };
}

export const contagemDeRecursos = (total: number): string =>
  total === 1 ? '1 recurso de acessibilidade pedido' : `${total} recursos de acessibilidade pedidos`;
