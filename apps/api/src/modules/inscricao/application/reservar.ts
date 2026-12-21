/** Prender a vaga e criar o pedido pendente, conferindo inscrição aberta e repetida. */
import { ErroInscricao, dataExpurgo } from '../domain/inscricao.ts';
import type { Pedido } from '../domain/inscricao.ts';
import type { Compra } from './compra.ts';
import type { RepositorioInscricao } from './portas.ts';

export async function reservarVaga(repositorio: RepositorioInscricao, compra: Compra): Promise<Pedido> {
  const { pessoaId, chave, dados, evento, tipo, motivoMeia } = compra;
  if (!evento.inscricoesAbertas) throw new ErroInscricao('inscricoes_fechadas', 'As inscrições deste evento estão fechadas.');
  if (await repositorio.temIngresso(pessoaId, evento.id)) throw new ErroInscricao('ja_inscrito', `Você já está no ${evento.nome}.`);
  const reserva = await repositorio.reservar(pessoaId, {
    eventoId: evento.id,
    tipoIngressoId: tipo.id,
    valorCentavos: tipo.precoCentavos,
    metodo: dados.metodo,
    chave,
    cartaoFinal: dados.cartao ? dados.cartao.numero.slice(-4) : null,
    recursos: dados.recursos,
    apagarAcessibilidadeApos: dataExpurgo(evento.fim),
    motivoMeia,
  });
  if (reserva === 'esgotado') throw new ErroInscricao('esgotado', `O ingresso "${tipo.nome}" esgotou.`, 'tipoIngressoId');
  return reserva;
}
