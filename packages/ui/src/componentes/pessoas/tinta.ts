/** Índice de 0 a 4 da tinta, estável para o mesmo nome (FNV-1a). */
export function tintaDoNome(nome: string): 0 | 1 | 2 | 3 | 4 {
  let hash = 0x811c9dc5;
  for (const letra of nome.trim().toLocaleLowerCase('pt-BR')) {
    hash ^= letra.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return (hash % 5) as 0 | 1 | 2 | 3 | 4;
}
