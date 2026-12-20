/**
 * Adaptadores da porta EnviadorEmail.
 * - dev: escreve o código no log local (nunca em produção);
 * - resend: API HTTP da Resend, chamada com o fetch nativo;
 * - brevo: API HTTP da Brevo, que aceita remetente sem domínio próprio (ADR 0037).
 * Os dois usam HTTPS porque o plano gratuito do Render bloqueia as portas SMTP.
 */
import type { EnviadorEmail } from '../application/portas.ts';
import type { Logger } from '../../../shared/logger.ts';

export function assuntoECorpo(codigo: string): { assunto: string; texto: string } {
  return {
    assunto: `Seu código de acesso: ${codigo}`,
    texto: [
      `Seu código de acesso é ${codigo.split('').join(' ')}.`,
      '',
      'Ele vale por 10 minutos e só pode ser usado uma vez.',
      'Se você não pediu este código, ignore este e-mail. Ninguém entra na sua conta sem ele.',
    ].join('\n'),
  };
}

export function enviadorDesenvolvimento(logger: Logger): EnviadorEmail {
  return {
    async enviarCodigo(email, codigo) {
      // O logger censura "email" e "codigo"; aqui o código aparece de propósito, só em desenvolvimento.
      logger.log('info', 'email_dev', { para: email.replace(/^(.).*(@.*)$/, '$1***$2'), codigoDesenvolvimento: codigo });
    },
  };
}

export interface OpcoesResend {
  readonly chave: string;
  readonly remetente: string;
  readonly fetch?: typeof fetch;
}

/** Envio de texto simples pela Resend; reaproveitado pelo recibo da inscrição. */
export async function enviarPelaResend(o: OpcoesResend, para: string, assunto: string, texto: string): Promise<void> {
  const r = await (o.fetch ?? fetch)('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${o.chave}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: o.remetente, to: [para], subject: assunto, text: texto }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) throw new Error(`Falha ao enviar e-mail (HTTP ${r.status}).`);
}

export function enviadorResend(o: OpcoesResend): EnviadorEmail {
  return enviadorDeCodigo((para, assunto, texto) => enviarPelaResend(o, para, assunto, texto));
}

export type EnviarTexto = (para: string, assunto: string, texto: string) => Promise<void>;

/** Monta o e-mail do código de acesso sobre qualquer canal de texto simples. */
export function enviadorDeCodigo(enviar: EnviarTexto): EnviadorEmail {
  return {
    async enviarCodigo(email, codigo) {
      const { assunto, texto } = assuntoECorpo(codigo);
      await enviar(email, assunto, texto);
    },
  };
}

/** "Nome <email@x>" ou só "email@x" no formato de remetente da Brevo. */
export function remetenteBrevo(remetente: string): { name?: string; email: string } {
  const m = /^\s*(.*?)\s*<([^<>\s]+@[^<>\s]+)>\s*$/.exec(remetente);
  if (m) return m[1] ? { name: m[1], email: m[2] as string } : { email: m[2] as string };
  return { email: remetente.trim() };
}

export type OpcoesBrevo = OpcoesResend;

/**
 * Envio de texto simples pela Brevo. Com remetente de e-mail gratuito (Gmail),
 * a Brevo troca o endereço por um do domínio compartilhado dela, autenticado.
 */
export async function enviarPeloBrevo(o: OpcoesBrevo, para: string, assunto: string, texto: string): Promise<void> {
  const r = await (o.fetch ?? fetch)('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': o.chave, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: remetenteBrevo(o.remetente), to: [{ email: para }], subject: assunto, textContent: texto }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) throw new Error(`Falha ao enviar e-mail (HTTP ${r.status}).`);
}

export const enviadorBrevo = (o: OpcoesBrevo): EnviadorEmail =>
  enviadorDeCodigo((para, assunto, texto) => enviarPeloBrevo(o, para, assunto, texto));
