/** A chave que assina o QR (obrigatória em produção) e o limite de requisições (ADR 0059). */
import { chavePrivadaDeBase64 } from '../shared/qr/ed25519.ts';
import type { Ambiente, ConfigLimite, ConfigQr, Variaveis } from './config-tipos.ts';

export function lerLimite(env: Variaveis, ambiente: Ambiente, erros: string[]): ConfigLimite | undefined {
  const geral = env['LIMITE_POR_MINUTO'];
  if (geral === undefined && ambiente !== 'producao') return undefined;
  const inteiro = (nome: string, padrao: number): number => {
    const texto = env[nome];
    const valor = texto === undefined ? padrao : Number(texto);
    if (!Number.isInteger(valor) || valor < 0) erros.push(`${nome} inválido: "${texto ?? ''}" (use um inteiro ≥ 0)`);
    return valor;
  };
  return {
    porMinuto: inteiro('LIMITE_POR_MINUTO', 120),
    porRedePorMinuto: inteiro('LIMITE_POR_REDE_POR_MINUTO', 3_000),
    sensiveisPorMinuto: inteiro('LIMITE_SENSIVEIS_POR_MINUTO', 10),
    confiarProxy: env['CONFIAR_PROXY'] === '1',
  };
}

export function lerQr(env: Variaveis, ambiente: Ambiente, erros: string[]): ConfigQr | undefined {
  const texto = env['QR_CHAVE_PRIVADA'];
  const kid = env['QR_CHAVE_ID'] ?? 'qr-1';
  if (!texto) {
    if (ambiente === 'producao') erros.push('QR_CHAVE_PRIVADA é obrigatória em produção (Ed25519, PKCS#8 DER em base64)');
    return undefined;
  }
  if (!/^[a-z0-9-]{1,20}$/.test(kid)) erros.push('QR_CHAVE_ID precisa ter de 1 a 20 letras minúsculas, números ou hífen');
  try {
    const privada = chavePrivadaDeBase64(texto);
    if (privada.asymmetricKeyType !== 'ed25519') throw new Error('tipo');
    return { kid, privada };
  } catch {
    erros.push('QR_CHAVE_PRIVADA inválida: use uma chave Ed25519 em PKCS#8 DER base64');
    return undefined;
  }
}
