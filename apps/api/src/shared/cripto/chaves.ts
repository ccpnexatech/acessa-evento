/** As chaves de cifra e de índice, lidas do ambiente e conferidas, e a normalização do e-mail antes do índice. */
import { timingSafeEqual } from 'node:crypto';
export interface Chaves {
  /** id (1–255) → chave de 32 bytes. */
  readonly cifra: ReadonlyMap<number, Buffer>;
  readonly atual: number;
  /** Chave do índice HMAC; separada da de cifra. */
  readonly indice: Buffer;
}

/** Ids de 1 a 255, chaves de 32 bytes, a atual registrada e a de índice separada das de cifra. */
export function validarChaves(chaves: Chaves): void {
  for (const [id, chave] of chaves.cifra) {
    if (!Number.isInteger(id) || id < 1 || id > 255) throw new Error(`Id de chave inválido: ${id}`);
    if (chave.length !== 32) throw new Error(`A chave ${id} precisa ter 32 bytes.`);
  }
  if (!chaves.cifra.has(chaves.atual)) throw new Error('A chave atual não está registrada.');
  if (chaves.indice.length < 32) throw new Error('A chave de índice precisa ter ao menos 32 bytes.');
  for (const chave of chaves.cifra.values()) {
    if (chave.length === chaves.indice.length && timingSafeEqual(chave, chaves.indice)) {
      throw new Error('A chave de índice não pode ser igual a uma chave de cifra.');
    }
  }
}

/**
 * Lê as chaves do ambiente.
 * CHAVES_CIFRA="1:<base64 32B>,2:<base64 32B>" (a de maior id é a atual)
 * CHAVE_INDICE="<base64 ≥32B>"
 * Gere com: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
 */
export function lerChaves(env: Readonly<Record<string, string | undefined>>): Chaves {
  const texto = env['CHAVES_CIFRA'];
  const indice = env['CHAVE_INDICE'];
  if (!texto || !indice) throw new Error('Defina CHAVES_CIFRA e CHAVE_INDICE.');
  const cifra = new Map<number, Buffer>();
  for (const par of texto.split(',').map((parte) => parte.trim()).filter(Boolean)) {
    const [id, b64] = par.split(':');
    if (!id || !b64) throw new Error('CHAVES_CIFRA deve ser "id:base64,id:base64".');
    cifra.set(Number(id), Buffer.from(b64, 'base64'));
  }
  return { cifra, atual: Math.max(...cifra.keys()), indice: Buffer.from(indice, 'base64') };
}

/** Normaliza e-mail antes do índice: o mesmo endereço sempre gera o mesmo hash. */
export const normalizarEmail = (email: string): string => email.trim().normalize('NFC').toLowerCase();
