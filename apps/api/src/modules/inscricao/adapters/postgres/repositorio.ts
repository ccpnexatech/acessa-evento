/** Adaptador Postgres da inscrição; a RLS e as funções do banco garantem vagas e posse. */
import type { Banco } from '../../../../shared/db/banco.ts';
import type { RepositorioInscricao } from '../../application/casos-de-uso.ts';
import type { IngressoSalvo, Pedido } from '../../domain/inscricao.ts';
import { CAMPOS_PEDIDO, SELECT_INGRESSO, ingressoDoPedido } from './consultas.ts';
import { detalheDoEvento, eventosDaVitrine } from './eventos.ts';
import { concluirPedido, reservarPedido } from './pedidos.ts';

export function repositorioInscricao(banco: Banco): RepositorioInscricao {
  return {
    eventos(filtros) {
      return banco.transacao({}, (executor) => eventosDaVitrine(executor, filtros));
    },
    evento(slug, pessoaId) {
      return banco.transacao(pessoaId ? { pessoaId } : {}, (executor) => detalheDoEvento(executor, slug));
    },
    async pedidoPorChave(pessoaId, chave) {
      const [pedido] = await banco.transacao({ pessoaId }, (executor) =>
        executor.consultar<Pedido>(`select ${CAMPOS_PEDIDO} from pedido where pessoa_id = $1 and chave_idempotencia = $2`, [pessoaId, chave]));
      return pedido ?? null;
    },
    async temIngresso(pessoaId, eventoId) {
      const [linha] = await banco.transacao({ pessoaId }, (executor) =>
        executor.consultar('select 1 from ingresso where pessoa_id = $1 and evento_id = $2 and cancelado_em is null', [pessoaId, eventoId]));
      return Boolean(linha);
    },
    reservar(pessoaId, reserva) {
      return banco.transacao({ pessoaId, eventoId: reserva.eventoId }, (executor) => reservarPedido(executor, pessoaId, reserva));
    },
    concluir(pessoaId, pedidoId, status, referencia) {
      return banco.transacao({ pessoaId }, (executor) => concluirPedido(executor, pessoaId, pedidoId, status, referencia));
    },
    ingressoDoPedido(pessoaId, pedidoId) {
      return banco.transacao({ pessoaId }, (executor) => ingressoDoPedido(executor, pedidoId));
    },
    ingressos(pessoaId) {
      return banco.transacao({ pessoaId }, (executor) =>
        executor.consultar<IngressoSalvo>(`${SELECT_INGRESSO} where i.pessoa_id = $1 and i.cancelado_em is null order by e.inicio`, [pessoaId]));
    },
  };
}
