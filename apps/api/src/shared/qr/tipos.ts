/** O conteúdo do QR e as portas de assinatura e verificação (ADR 0006, 0022 e 0030). */
export interface ConteudoQr {
  /** Id da chave que assinou, para trocar de chave sem invalidar tudo de uma vez. */
  readonly k: string;
  /** Ingresso (QR do congressista, igual ao da v1.0.0). */
  readonly i?: string;
  /** Credencial sem ingresso (ADR 0030). O QR tem `i` ou `c`, nunca os dois. */
  readonly c?: string;
  /** Evento. */
  readonly e: string;
  /** Validade, em segundos desde 1970. */
  readonly x: number;
}

export interface Assinador {
  readonly kid: string;
  /** Chave pública Ed25519 crua (32 bytes) em base64url. */
  readonly chavePublica: string;
  assinar(mensagem: Uint8Array): Uint8Array;
}

export interface Verificador {
  verificar(kid: string, mensagem: Uint8Array, assinatura: Uint8Array): boolean;
}

export type AlvoQr = { readonly i: string } | { readonly c: string };

export type LeituraQr =
  | { readonly ok: true; readonly conteudo: ConteudoQr }
  | { readonly ok: false; readonly motivo: 'formato' | 'assinatura' | 'vencido' | 'outro_evento' };
