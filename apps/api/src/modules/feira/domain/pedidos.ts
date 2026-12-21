/** Pedidos de serviço do expositor e o nível de patrocínio que o investimento alcança. */
import { dadosInvalidos } from '../../../shared/dominio/erro.ts';

export function validarQuantidade(corpo: unknown): number {
  const quantidade = (corpo as { quantidade?: unknown } | null)?.quantidade;
  if (typeof quantidade !== 'number' || !Number.isInteger(quantidade) || quantidade < 1 || quantidade > 999) {
    throw dadosInvalidos('Quantidade: informe um número de 1 a 999.');
  }
  return quantidade;
}

export function validarSituacaoDoPedido(corpo: unknown): 'pedido' | 'confirmado' | 'cancelado' {
  const situacao = (corpo as { situacao?: unknown } | null)?.situacao;
  if (situacao !== 'pedido' && situacao !== 'confirmado' && situacao !== 'cancelado') throw dadosInvalidos('Situação: escolha uma das opções.');
  return situacao;
}

export interface Nivel {
  readonly nome: string;
  readonly investimentoMinimoCentavos: number;
}

/** Quanto falta para o próximo nível, para a tela dizer "faltam R$ X para Ouro". */
export function proximoNivel(investimentoCentavos: number, niveis: readonly Nivel[]): { nome: string; faltamCentavos: number } | null {
  const acima = niveis.filter((nivel) => nivel.investimentoMinimoCentavos > investimentoCentavos)
    .sort((primeiro, segundo) => primeiro.investimentoMinimoCentavos - segundo.investimentoMinimoCentavos)[0];
  return acima ? { nome: acima.nome, faltamCentavos: acima.investimentoMinimoCentavos - investimentoCentavos } : null;
}
