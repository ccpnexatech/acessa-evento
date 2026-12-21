/** Base64url sem preenchimento (RFC 4648, seção 5). O app tem a mesma cópia, travada pelo vetor de teste. Puro, sem I/O. */
const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export function paraBase64url(bytes: Uint8Array): string {
  let texto = '';
  for (let indice = 0; indice < bytes.length; indice += 3) {
    const grupo = ((bytes[indice] ?? 0) << 16) | ((bytes[indice + 1] ?? 0) << 8) | (bytes[indice + 2] ?? 0);
    const resto = Math.min(3, bytes.length - indice);
    for (let sexteto = 0; sexteto < resto + 1; sexteto++) texto += ALFABETO[(grupo >> (18 - 6 * sexteto)) & 63];
  }
  return texto;
}

export function deBase64url(texto: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]*$/.test(texto) || texto.length % 4 === 1) return null;
  const saida: number[] = [];
  for (let indice = 0; indice < texto.length; indice += 4) {
    const bloco = texto.slice(indice, indice + 4);
    let grupo = 0;
    for (let sexteto = 0; sexteto < 4; sexteto++) grupo = (grupo << 6) | (sexteto < bloco.length ? ALFABETO.indexOf(bloco[sexteto] ?? '') : 0);
    saida.push((grupo >> 16) & 255);
    if (bloco.length > 2) saida.push((grupo >> 8) & 255);
    if (bloco.length > 3) saida.push(grupo & 255);
  }
  return Uint8Array.from(saida);
}
