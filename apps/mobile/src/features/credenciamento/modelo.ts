/**
 * Tipos do credenciamento no aparelho da equipe (feature 04). A decisão de
 * cada leitura fica em `leitura.ts`; as entradas e a busca, em `entradas.ts`.
 */

export interface Participante {
  readonly ingressoId: string;
  readonly nome: string;
  readonly tipo: string;
  readonly recursos: readonly string[];
  readonly checkin: { readonly em: string; readonly portao: string } | null;
}

export interface Pacote {
  readonly evento: { readonly id: string; readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string };
  readonly chaves: readonly { readonly kid: string; readonly publica: string }[];
  readonly participantes: readonly Participante[];
  readonly geradoEm: string;
}

export interface CheckinLocal {
  readonly id: string;
  readonly ingressoId: string;
  readonly portao: string;
  readonly metodo: 'qr' | 'manual';
  readonly feitoEm: string;
  readonly documentoConferido?: true;
}

export type Resultado =
  | { readonly tipo: 'valido'; readonly ingressoId: string; readonly participante: Participante | null }
  | { readonly tipo: 'repetido'; readonly ingressoId: string; readonly participante: Participante | null; readonly anterior: { readonly em: string; readonly portao: string } }
  | { readonly tipo: 'invalido'; readonly motivo: 'formato' | 'assinatura' | 'vencido' | 'outro_evento' };
