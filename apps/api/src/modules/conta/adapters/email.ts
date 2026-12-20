/**
 * Adaptadores da porta EnviadorEmail.
 * - dev: escreve o código no log local (nunca em produção);
 * - resend: API HTTP da Resend, chamada com o fetch nativo;
 * - brevo: API HTTP da Brevo, que aceita remetente sem domínio próprio (ADR 0037).
 * Os dois usam HTTPS porque o plano gratuito do Render bloqueia as portas SMTP.
 */
import type { EnviadorEmail } from '../application/portas.ts';
import type { Logger } from '../../../shared/logger.ts';

const escapar = (t: string): string =>
  t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * E-mail do código de acesso. O código vai inteiro, sem espaços, no assunto, no texto
 * e em destaque no HTML: é o formato que os leitores de e-mail reconhecem como código
 * de verificação (o Gmail oferece "Copiar código" por heurística, sem garantia).
 * No HTML, o aria-label soletra os dígitos para leitores de tela.
 */
export function assuntoECorpo(codigo: string): { assunto: string; texto: string; html: string } {
  const c = escapar(codigo);
  const soletrado = escapar(codigo.split('').join(' '));
  return {
    assunto: `${codigo} é o seu código de verificação do Acessa Evento`,
    texto: [
      `Seu código de verificação é: ${codigo}`,
      '',
      'Ele vale por 10 minutos e só pode ser usado uma vez.',
      'Se você não pediu este código, ignore este e-mail. Ninguém entra na sua conta sem ele.',
    ].join('\n'),
    html: [
      '<!doctype html><html lang="pt-BR"><body style="margin:0;padding:24px;font-family:Arial,Helvetica,sans-serif;color:#1a1a1a">',
      '<p style="margin:0 0 8px;font-size:16px">Seu código de verificação é:</p>',
      `<p style="margin:0 0 16px;font-size:32px;font-weight:700;letter-spacing:6px" aria-label="${soletrado}">${c}</p>`,
      '<p style="margin:0 0 4px;font-size:14px">Ele vale por 10 minutos e só pode ser usado uma vez.</p>',
      '<p style="margin:0;font-size:14px">Se você não pediu este código, ignore este e-mail. Ninguém entra na sua conta sem ele.</p>',
      '</body></html>',
    ].join(''),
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
export async function enviarPelaResend(o: OpcoesResend, para: string, assunto: string, texto: string, html?: string): Promise<void> {
  const r = await (o.fetch ?? fetch)('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${o.chave}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: o.remetente, to: [para], subject: assunto, text: texto, ...(html ? { html } : {}) }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) throw new Error(`Falha ao enviar e-mail (HTTP ${r.status}).`);
}

export function enviadorResend(o: OpcoesResend): EnviadorEmail {
  return enviadorDeCodigo((para, assunto, texto, html) => enviarPelaResend(o, para, assunto, texto, html));
}

/** Texto simples, com HTML opcional (só o código de acesso usa HTML). */
export type EnviarTexto = (para: string, assunto: string, texto: string, html?: string) => Promise<void>;

/** Monta o e-mail do código de acesso sobre qualquer canal de texto simples. */
export function enviadorDeCodigo(enviar: EnviarTexto): EnviadorEmail {
  return {
    async enviarCodigo(email, codigo) {
      const { assunto, texto, html } = assuntoECorpo(codigo);
      await enviar(email, assunto, texto, html);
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
export async function enviarPeloBrevo(o: OpcoesBrevo, para: string, assunto: string, texto: string, html?: string): Promise<void> {
  const r = await (o.fetch ?? fetch)('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': o.chave, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: remetenteBrevo(o.remetente), to: [{ email: para }], subject: assunto, textContent: texto, ...(html ? { htmlContent: html } : {}) }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) throw new Error(`Falha ao enviar e-mail (HTTP ${r.status}).`);
}

export const enviadorBrevo = (o: OpcoesBrevo): EnviadorEmail =>
  enviadorDeCodigo((para, assunto, texto, html) => enviarPeloBrevo(o, para, assunto, texto, html));
