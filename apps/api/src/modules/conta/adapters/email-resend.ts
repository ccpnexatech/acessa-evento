/** Envio pela API HTTP da Resend, com o fetch nativo. */
import type { EnviadorEmail } from '../application/portas.ts';
import { enviadorDeCodigo } from './email-codigo.ts';

export interface OpcoesResend {
  readonly chave: string;
  readonly remetente: string;
  readonly fetch?: typeof fetch;
}

/** Envio de texto simples pela Resend; reaproveitado pelo recibo da inscrição. */
export async function enviarPelaResend(opcoes: OpcoesResend, para: string, assunto: string, texto: string, html?: string): Promise<void> {
  const resposta = await (opcoes.fetch ?? fetch)('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${opcoes.chave}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: opcoes.remetente, to: [para], subject: assunto, text: texto, ...(html ? { html } : {}) }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!resposta.ok) throw new Error(`Falha ao enviar e-mail (HTTP ${resposta.status}).`);
}

export function enviadorResend(opcoes: OpcoesResend): EnviadorEmail {
  return enviadorDeCodigo((para, assunto, texto, html) => enviarPelaResend(opcoes, para, assunto, texto, html));
}
