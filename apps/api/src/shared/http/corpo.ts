/** Lê o corpo JSON da requisição, com limite de tamanho; vazio vira undefined. */
import type { IncomingMessage } from 'node:http';
import { ErroHttp } from './tipos.ts';

const grandeDemais = (limite: number): ErroHttp => new ErroHttp(413, 'corpo_grande_demais', `O corpo passa de ${limite} bytes.`);

export async function lerJson(requisicao: IncomingMessage, limite: number): Promise<unknown> {
  const tipo = requisicao.headers['content-type'] ?? '';
  if (Number(requisicao.headers['content-length'] ?? '0') > limite) throw grandeDemais(limite);
  const partes: Buffer[] = [];
  let total = 0;
  for await (const parte of requisicao) {
    const bloco = parte as Buffer;
    total += bloco.length;
    if (total > limite) throw grandeDemais(limite);
    partes.push(bloco);
  }
  if (total === 0) return undefined;
  if (!/^application\/json\b/i.test(tipo)) throw new ErroHttp(415, 'tipo_nao_suportado', 'Envie o corpo como application/json.');
  try {
    return JSON.parse(Buffer.concat(partes).toString('utf8')) as unknown;
  } catch {
    throw new ErroHttp(400, 'json_invalido', 'O corpo não é um JSON válido.');
  }
}
