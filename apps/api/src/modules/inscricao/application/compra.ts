/** Uma compra em andamento: quem compra, qual ingresso e com qual chave. */
import { ErroInscricao } from '../domain/inscricao.ts';
import type { DadosInscricao, DetalheEvento, MotivoMeia, TipoIngresso } from '../domain/inscricao.ts';

export interface Compra {
  readonly pessoaId: string;
  readonly chave: string;
  readonly dados: DadosInscricao;
  readonly evento: DetalheEvento;
  readonly tipo: TipoIngresso;
  readonly motivoMeia: MotivoMeia | null;
}

export const RECUSADO = 'Pagamento não aprovado. Tente outro cartão ou pague com Pix.';

/** O tipo de ingresso pedido; meia-entrada só com o motivo declarado, nos outros o motivo é ignorado. */
export function tipoEscolhido(evento: DetalheEvento, dados: DadosInscricao): Pick<Compra, 'tipo' | 'motivoMeia'> {
  const tipo = evento.tipos.find((candidato) => candidato.id === dados.tipoIngressoId);
  if (!tipo) throw new ErroInscricao('tipo_inexistente', 'Tipo de ingresso não encontrado.', 'tipoIngressoId');
  const motivoMeia = tipo.modalidade === 'meia' ? dados.motivoMeia : null;
  if (tipo.modalidade === 'meia' && !motivoMeia) {
    throw new ErroInscricao('dados_invalidos', 'Informe o motivo da meia-entrada. O documento é conferido na entrada do evento.', 'motivoMeia');
  }
  return { tipo, motivoMeia };
}
