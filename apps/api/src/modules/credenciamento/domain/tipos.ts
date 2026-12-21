/** Os tipos do credenciamento (feature 04): check-in enviado pelo aparelho, participante, evento da equipe e o erro. */
export type MetodoCheckin = 'qr' | 'manual';
export type Situacao = 'valido' | 'repetido';

export interface CheckinEnviado {
  /** Gerado no aparelho: reenviar a fila não duplica. */
  readonly id: string;
  readonly ingressoId: string;
  readonly portao: string;
  readonly metodo: MetodoCheckin;
  /** Hora do aparelho na leitura (ISO 8601). */
  readonly feitoEm: string;
}

export interface Participante {
  readonly ingressoId: string;
  readonly nome: string;
  readonly tipo: string;
  readonly recursos: readonly string[];
  readonly checkin: { readonly em: string; readonly portao: string } | null;
}

export interface EventoEquipe {
  readonly id: string;
  readonly slug: string;
  readonly nome: string;
  readonly inicio: string;
  readonly fim: string;
}

export type CodigoErroCredenciamento = 'evento_inexistente' | 'sem_papel' | 'dados_invalidos';

export class ErroCredenciamento extends Error {
  readonly codigo: CodigoErroCredenciamento;

  constructor(codigo: CodigoErroCredenciamento, mensagem: string) {
    super(mensagem);
    this.name = 'ErroCredenciamento';
    this.codigo = codigo;
  }
}
