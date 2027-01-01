/** Peças pequenas da entrada: caminho sem barra no fim, cabeçalhos achatados e IPv4 sem o prefixo do dual-stack. */
import { createHash } from 'node:crypto';
import { isIP } from 'node:net';
import type { IncomingMessage } from 'node:http';

export function normalizar(caminho: string): string {
  return caminho.length > 1 ? caminho.replace(/\/+$/, '') : caminho;
}

export function achatar(cabecalhos: IncomingMessage['headers']): Record<string, string | undefined> {
  const saida: Record<string, string | undefined> = {};
  for (const [nome, valor] of Object.entries(cabecalhos)) saida[nome] = Array.isArray(valor) ? valor.join(', ') : valor;
  return saida;
}

/** Socket dual-stack entrega IPv4 como "::ffff:1.2.3.4"; o registro guarda o IPv4 puro. */
export const semPrefixoV4 = (ip: string): string => (ip.startsWith('::ffff:') && isIP(ip.slice(7)) === 4 ? ip.slice(7) : ip);

/**
 * IP de quem chamou. Atrás de um proxy confiável (Render), o proxy acrescenta o
 * IP real no FIM do X-Forwarded-For; o começo pode ter sido escrito pelo cliente.
 */
export function ipDoCliente(xff: string | undefined, socket: string | undefined, confiarProxy: boolean): string {
  if (confiarProxy && xff) {
    const ultimo = xff.split(',').map((parte) => parte.trim()).filter(Boolean).at(-1);
    if (ultimo) return ultimo;
  }
  return socket ?? 'desconhecido';
}

/** De quem é a cota: da sessão, pelo resumo dela, ou do IP de quem não entrou (ADR 0059). */
export const quemPede = (ip: string, autorizacao?: string): string =>
  (autorizacao ? `p:${createHash('sha256').update(autorizacao).digest('base64url').slice(0, 22)}` : `a:${ip}`);
