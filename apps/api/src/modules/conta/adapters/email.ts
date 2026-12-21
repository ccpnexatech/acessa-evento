/**
 * Adaptadores da porta EnviadorEmail.
 * - dev: escreve o código no log local (nunca em produção);
 * - resend: API HTTP da Resend, chamada com o fetch nativo;
 * - brevo: API HTTP da Brevo, que aceita remetente sem domínio próprio (ADR 0037).
 * Os dois usam HTTPS porque o plano gratuito do Render bloqueia as portas SMTP.
 */
export { assuntoECorpo, enviadorDeCodigo, enviadorDesenvolvimento } from './email-codigo.ts';
export type { EnviarTexto } from './email-codigo.ts';
export { enviadorResend, enviarPelaResend } from './email-resend.ts';
export type { OpcoesResend } from './email-resend.ts';
export { enviadorBrevo, enviarPeloBrevo, remetenteBrevo } from './email-brevo.ts';
export type { OpcoesBrevo } from './email-brevo.ts';
