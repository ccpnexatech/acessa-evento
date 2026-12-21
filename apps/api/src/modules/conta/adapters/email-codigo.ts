/** O e-mail do código de acesso, sobre qualquer canal de texto simples. */
import type { EnviadorEmail } from '../application/portas.ts';
import type { Logger } from '../../../shared/logger.ts';

const escapar = (texto: string): string =>
  texto.replace(/[&<>"']/g, (caractere) => `&#${caractere.charCodeAt(0)};`);

/**
 * E-mail do código de acesso. O código vai inteiro, sem espaços, no assunto, no texto
 * e em destaque no HTML: é o formato que os leitores de e-mail reconhecem como código
 * de verificação (o Gmail oferece "Copiar código" por heurística, sem garantia).
 * No HTML, o aria-label soletra os dígitos para leitores de tela.
 */
export function assuntoECorpo(codigo: string): { assunto: string; texto: string; html: string } {
  const codigoEscapado = escapar(codigo);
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
      `<p style="margin:0 0 16px;font-size:32px;font-weight:700;letter-spacing:6px" aria-label="${soletrado}">${codigoEscapado}</p>`,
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
