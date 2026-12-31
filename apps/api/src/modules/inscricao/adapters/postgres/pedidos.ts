/** Escritas do pedido: prender a vaga, e concluir aprovado ou recusado. */
import type { Executor } from '../../../../shared/db/banco.ts';
import type { NovaReserva } from '../../application/casos-de-uso.ts';
import type { IngressoSalvo, Pedido, StatusPedido } from '../../domain/inscricao.ts';
import { CAMPOS_PEDIDO, ingressoDoPedido } from './consultas.ts';

export async function reservarPedido(executor: Executor, pessoaId: string, reserva: NovaReserva): Promise<Pedido | 'esgotado'> {
  const [{ reservou } = { reservou: false }] = await executor.consultar<{ reservou: boolean }>('select usar_chamada($1) or reservar_vaga($1) as reservou', [reserva.tipoIngressoId]);
  if (!reservou) return 'esgotado' as const;
  const [pedido] = await executor.consultar<Pedido>(
    `insert into pedido (pessoa_id, evento_id, tipo_ingresso_id, valor_centavos, metodo, chave_idempotencia, cartao_final)
     values ($1, $2, $3, $4, $5, $6, $7) returning ${CAMPOS_PEDIDO}`,
    [pessoaId, reserva.eventoId, reserva.tipoIngressoId, reserva.valorCentavos, reserva.metodo, reserva.chave, reserva.cartaoFinal]);
  if (reserva.recursos.length) {
    await executor.consultar(
      `insert into pedido_acessibilidade (pessoa_id, evento_id, recursos, apagar_apos) values ($1, $2, $3, $4)
       on conflict (pessoa_id, evento_id) do update set recursos = excluded.recursos, apagar_apos = excluded.apagar_apos`,
      [pessoaId, reserva.eventoId, reserva.recursos, reserva.apagarAcessibilidadeApos]);
  }
  if (reserva.motivoMeia) {
    // Quem já declarou neste evento mantém a declaração (ela pode até já ter sido conferida).
    await executor.consultar(
      'insert into elegibilidade_meia (evento_id, pessoa_id, motivo) values ($1, $2, $3) on conflict (evento_id, pessoa_id) do nothing',
      [reserva.eventoId, pessoaId, reserva.motivoMeia]);
  }
  if (!pedido) throw new Error('Pedido não criado.');
  return pedido;
}

export async function concluirPedido(
  executor: Executor, pessoaId: string, pedidoId: string, status: Exclude<StatusPedido, 'pendente'>, referencia: string,
): Promise<IngressoSalvo | null> {
  const [pedido] = await executor.consultar<{ evento_id: string; tipo_ingresso_id: string }>(
    `update pedido set status = $2, referencia_provedor = $3, atualizado_em = now()
     where id = $1 and status = 'pendente' returning evento_id, tipo_ingresso_id`, [pedidoId, status, referencia]);
  if (!pedido) return status === 'aprovado' ? ingressoDoPedido(executor, pedidoId) : null;
  if (status === 'recusado') {
    await executor.consultar('select liberar_vaga($1)', [pedidoId]);
    return null;
  }
  await executor.consultar('insert into ingresso (pedido_id, pessoa_id, evento_id, tipo_ingresso_id) values ($1, $2, $3, $4)',
    [pedidoId, pessoaId, pedido.evento_id, pedido.tipo_ingresso_id]);
  return ingressoDoPedido(executor, pedidoId);
}
