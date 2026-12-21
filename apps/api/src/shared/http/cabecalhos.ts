/** Cabeçalhos que toda resposta leva: segurança, id da requisição, HSTS em produção e CORS por lista. */
import type { Resposta } from './tipos.ts';

const SEGURANCA: Readonly<Record<string, string>> = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
  'cross-origin-resource-policy': 'same-site',
  'cache-control': 'no-store',
};

/** A página pública só mostra a foto da capa (https) e o próprio estilo; nada de script. */
const CSP_PAGINA = "default-src 'none'; img-src https:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

export function cabecalhosBase(id: string, origem: string | undefined, permitidas: readonly string[], producao: boolean): Record<string, string> {
  const cabecalhos: Record<string, string> = { ...SEGURANCA, 'x-request-id': id };
  if (producao) cabecalhos['strict-transport-security'] = 'max-age=31536000; includeSubDomains';
  if (origem && permitidas.includes(origem)) {
    cabecalhos['access-control-allow-origin'] = origem;
    cabecalhos['vary'] = 'Origin';
  }
  return cabecalhos;
}

/** O tipo do corpo (HTML, problema ou JSON) e o CSP da página pública. */
export function cabecalhosDoCorpo(resposta: Resposta): Record<string, string> {
  const { html } = resposta;
  if (html === undefined && resposta.corpo === undefined) return {};
  const tipo = html !== undefined ? 'text/html' : resposta.status >= 400 ? 'application/problem+json' : 'application/json';
  return { ...(html !== undefined ? { 'content-security-policy': CSP_PAGINA } : {}), 'content-type': `${tipo}; charset=utf-8` };
}

export function preflight(origem: string | undefined, permitidas: readonly string[]): Resposta {
  if (!origem || !permitidas.includes(origem)) return { status: 403, corpo: { titulo: 'Origem não permitida', codigo: 'origem_nao_permitida' } };
  return {
    status: 204,
    cabecalhos: {
      'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE',
      'access-control-allow-headers': 'authorization, content-type, idempotency-key',
      'access-control-max-age': '600',
    },
  };
}
