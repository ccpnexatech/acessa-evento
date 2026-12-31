/** O banco e o que vem com ele (chaves de cifra, e-mail e QR), e as origens de CORS. */
import { lerChaves } from '../shared/cripto/aes-gcm.ts';
import type { Chaves } from '../shared/cripto/aes-gcm.ts';
import { lerCodigoDeTeste } from './config-codigo-de-teste.ts';
import { lerEmail } from './config-email.ts';
import { lerQr } from './config-protecao.ts';
import type { Ambiente, ConfigBanco, Variaveis } from './config-tipos.ts';

export function lerCors(env: Variaveis, ambiente: Ambiente, erros: string[]): string[] {
  const origens = (env['CORS_ORIGENS'] ?? '').split(',').map((origem) => origem.trim()).filter(Boolean);
  for (const origem of origens) {
    if (!/^https?:\/\/[^/\s]+$/.test(origem)) erros.push(`CORS_ORIGENS com origem inválida: "${origem}"`);
    if (ambiente === 'producao' && origem.startsWith('http://')) erros.push(`CORS_ORIGENS sem HTTPS em produção: "${origem}"`);
  }
  return origens;
}

/** Sem DATABASE_URL, a API sobe só com a /saude; em produção, o banco é obrigatório. */
export function lerBanco(env: Variaveis, ambiente: Ambiente, erros: string[]): ConfigBanco | undefined {
  const url = env['DATABASE_URL'];
  if (url === undefined) {
    if (ambiente === 'producao') erros.push('DATABASE_URL é obrigatória em produção');
    return undefined;
  }
  if (!/^postgres(?:ql)?:\/\//.test(url)) erros.push('DATABASE_URL precisa começar com postgres://');
  let chaves: Chaves | undefined;
  try {
    chaves = lerChaves(env);
  } catch (falha) {
    erros.push((falha as Error).message);
  }
  const email = lerEmail(env, ambiente, erros);
  const qr = lerQr(env, ambiente, erros);
  if (!chaves || !email) return undefined;
  const codigoDeTeste = lerCodigoDeTeste(env, ambiente, erros);
  return { url, chaves, email, ...(qr ? { qr } : {}), ...(codigoDeTeste ? { codigoDeTeste } : {}) };
}
