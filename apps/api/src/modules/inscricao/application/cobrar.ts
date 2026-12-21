/** Cobrar no provedor e concluir o pedido: aprovado emite o ingresso, recusado devolve a vaga. */
import { ErroInscricao } from '../domain/inscricao.ts';
import type { IngressoSalvo, Pedido } from '../domain/inscricao.ts';
import { RECUSADO } from './compra.ts';
import type { Compra } from './compra.ts';
import type { DependenciasInscricao } from './portas.ts';

export async function cobrarEConcluir(dependencias: DependenciasInscricao, compra: Compra, pedido: Pedido): Promise<IngressoSalvo> {
  const { pessoaId, chave, dados, evento, tipo } = compra;
  const { repositorio, auditoria } = dependencias;
  // Se o provedor falhar aqui, o pedido segue pendente e a vaga presa: a mesma chave retoma daqui.
  const cobranca = await dependencias.pagamento.cobrar({
    chave, valorCentavos: pedido.valorCentavos, metodo: pedido.metodo, cartao: dados.cartao, descricao: `${evento.nome} · ${tipo.nome}`,
  });
  if (!cobranca.aprovado) {
    await repositorio.concluir(pessoaId, pedido.id, 'recusado', cobranca.referencia);
    await auditoria.registrar({ atorId: pessoaId, acao: 'pagamento.recusado', dados: { pedidoId: pedido.id, metodo: pedido.metodo } });
    throw new ErroInscricao('pagamento_recusado', RECUSADO);
  }
  const ingresso = await repositorio.concluir(pessoaId, pedido.id, 'aprovado', cobranca.referencia);
  if (!ingresso) throw new Error('Pedido aprovado sem ingresso emitido.');
  await auditoria.registrar({ atorId: pessoaId, acao: 'inscricao.concluida', dados: { pedidoId: pedido.id, ingressoId: ingresso.id } });
  // Recibo é cortesia: falha no e-mail não desfaz a inscrição.
  await dependencias.notificador
    .recibo(pessoaId, { evento: evento.nome, tipo: tipo.nome, valorCentavos: pedido.valorCentavos, metodo: pedido.metodo, pedidoId: pedido.id })
    .catch(() => undefined);
  return ingresso;
}
