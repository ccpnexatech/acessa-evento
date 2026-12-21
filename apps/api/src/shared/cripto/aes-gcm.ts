/**
 * AES-256-GCM e HMAC-SHA256 com node:crypto, sem dependências.
 *
 * Formato do cifrado: [versão do formato 1B][id da chave 1B][IV 12B][tag 16B][dados].
 * O id da chave permite rotação: cifra com a chave atual, decifra com qualquer
 * chave ainda registrada.
 */
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto';
import { validarChaves } from './chaves.ts';
import type { Chaves } from './chaves.ts';
import type { Cifrador, Indexador } from './portas.ts';

export { lerChaves, normalizarEmail } from './chaves.ts';
export type { Chaves } from './chaves.ts';

const FORMATO = 1;
const IV = 12;
const TAG = 16;

export class CifradorAesGcm implements Cifrador, Indexador {
  readonly #chaves: Chaves;

  constructor(chaves: Chaves) {
    validarChaves(chaves);
    this.#chaves = chaves;
  }

  cifrar(texto: string, contexto: string): Buffer {
    const id = this.#chaves.atual;
    const iv = randomBytes(IV);
    const cifra = createCipheriv('aes-256-gcm', this.#chave(id), iv);
    cifra.setAAD(Buffer.from(contexto, 'utf8'));
    const dados = Buffer.concat([cifra.update(texto, 'utf8'), cifra.final()]);
    return Buffer.concat([Buffer.from([FORMATO, id]), iv, cifra.getAuthTag(), dados]);
  }

  decifrar(cifrado: Buffer, contexto: string): string {
    if (cifrado.length < 2 + IV + TAG || cifrado[0] !== FORMATO) throw new Error('Cifrado em formato desconhecido.');
    const id = cifrado[1] ?? 0;
    const iv = cifrado.subarray(2, 2 + IV);
    const tag = cifrado.subarray(2 + IV, 2 + IV + TAG);
    const decifra = createDecipheriv('aes-256-gcm', this.#chave(id), iv);
    decifra.setAAD(Buffer.from(contexto, 'utf8'));
    decifra.setAuthTag(tag);
    try {
      return Buffer.concat([decifra.update(cifrado.subarray(2 + IV + TAG)), decifra.final()]).toString('utf8');
    } catch {
      throw new Error('Não foi possível decifrar: dado adulterado, chave ou contexto errado.');
    }
  }

  indice(valor: string, contexto: string): Buffer {
    return createHmac('sha256', this.#chaves.indice).update(`${contexto}\u0000${valor}`, 'utf8').digest();
  }

  #chave(id: number): Buffer {
    const chave = this.#chaves.cifra.get(id);
    if (!chave) throw new Error(`Chave ${id} não registrada.`);
    return chave;
  }
}
