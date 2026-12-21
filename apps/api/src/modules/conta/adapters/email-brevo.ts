/** Envio pela API HTTP da Brevo, que aceita remetente sem domínio próprio (ADR 0037). */
import type { EnviadorEmail } from '../application/portas.ts';
import { enviadorDeCodigo } from './email-codigo.ts';
import type { OpcoesResend } from './email-resend.ts';

/** "Nome <email@x>" ou só "email@x" no formato de remetente da Brevo. */
export function remetenteBrevo(remetente: string): { name?: string; email: string } {
  const partes = /^\s*(.*?)\s*<([^<>\s]+@[^<>\s]+)>\s*$/.exec(remetente);
  if (partes) return partes[1] ? { name: partes[1], email: partes[2] as string } : { email: partes[2] as string };
  return { email: remetente.trim() };
}

export type OpcoesBrevo = OpcoesResend;

/**
 * Envio de texto simples pela Brevo. Com remetente de e-mail gratuito (Gmail),
 * a Brevo troca o endereço por um do domínio compartilhado dela, autenticado.
 */
export async function enviarPeloBrevo(opcoes: OpcoesBrevo, para: string, assunto: string, texto: string, html?: string): Promise<void> {
  const resposta = await (opcoes.fetch ?? fetch)('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': opcoes.chave, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: remetenteBrevo(opcoes.remetente), to: [{ email: para }], subject: assunto, textContent: texto, ...(html ? { htmlContent: html } : {}) }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!resposta.ok) throw new Error(`Falha ao enviar e-mail (HTTP ${resposta.status}).`);
}

export const enviadorBrevo = (opcoes: OpcoesBrevo): EnviadorEmail =>
  enviadorDeCodigo((para, assunto, texto, html) => enviarPeloBrevo(opcoes, para, assunto, texto, html));
