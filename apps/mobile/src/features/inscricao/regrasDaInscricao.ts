/** Regras puras da inscrição em passos: ordem, validação, pedido e o que fazer quando o pagamento falha. */
import type { PedidoInscricao } from './api';
import type { Metodo } from './pagamento';
import type { MotivoMeia, RecursoPedido } from './vocabularioDaInscricao';
import type { TipoIngresso } from './modelo';

export type Passo = 'ingresso' | 'motivo' | 'acessibilidade' | 'pagamento';

const PASSOS: readonly { readonly id: Passo; readonly nome: string }[] = [
  { id: 'ingresso', nome: 'Ingresso' },
  { id: 'motivo', nome: 'Por que meia' },
  { id: 'acessibilidade', nome: 'Acessibilidade' },
  { id: 'pagamento', nome: 'Pagamento' },
];

/** Com um tipo de ingresso só, ele já vem escolhido. */
export const unicoTipo = (tipos: readonly TipoIngresso[]): TipoIngresso | undefined => (tipos.length === 1 && !tipos[0]?.esgotado ? tipos[0] : undefined);

export const ehMeia = (tipo: TipoIngresso | null): boolean => tipo?.modalidade === 'meia';

/** Só a meia pergunta o motivo, e ingresso de graça pula o pagamento. */
export const passosDe = (tipo: TipoIngresso | null): typeof PASSOS =>
  PASSOS.filter(({ id }) => (id === 'motivo' ? ehMeia(tipo) : id === 'pagamento' ? tipo?.precoCentavos !== 0 : true));

/** "Marina, você vai!": só o primeiro nome, como quem chama. */
export const fraseDaConquista = (nome: string | null): string => (nome?.trim() ? `${nome.trim().split(/\s+/)[0]}, você vai!` : 'Você vai!');

/** O que impede de sair do passo; nada, segue. */
export function erroDoPasso(passo: Passo, { tipo, motivo }: { readonly tipo: TipoIngresso | null; readonly motivo: MotivoMeia | null }): string | null {
  if (passo === 'ingresso' && !tipo) return 'Escolha um tipo de ingresso.';
  if (passo === 'motivo' && !motivo) return 'Diga por que você tem direito à meia-entrada.';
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

export const contagemDeRecursos = (total: number): string =>
  total === 1 ? '1 recurso de acessibilidade pedido' : `${total} recursos de acessibilidade pedidos`;
