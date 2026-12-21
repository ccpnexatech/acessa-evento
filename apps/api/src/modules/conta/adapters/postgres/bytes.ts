/** Bytes no formato que o driver do Postgres grava em bytea. */
export const bytes = (dados: Uint8Array): Buffer => Buffer.from(dados.buffer, dados.byteOffset, dados.byteLength);
