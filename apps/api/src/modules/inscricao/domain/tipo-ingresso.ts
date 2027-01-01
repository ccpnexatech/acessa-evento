/** Um tipo de ingresso como a página de inscrição mostra. */
export interface TipoIngresso {
  readonly id: string;
  readonly nome: string;
  readonly descricao: string | null;
  readonly precoCentavos: number;
  readonly esgotado: boolean;
  /** Ausente nos eventos da v1.0.0: vale como inteira (ADR 0027). */
  readonly modalidade?: 'inteira' | 'meia' | 'acompanhante' | 'cortesia';
  /** Só vem quando o organizador escolheu mostrar o saldo ao público. */
  readonly vagasRestantes?: number | null;
}
