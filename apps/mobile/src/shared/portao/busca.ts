/** Quantas pessoas a busca pelo nome achou, dito por extenso para o leitor de tela. */
export function contagemDaBusca(termo: string, total: number): string | null {
  if (termo.trim().length < 2) return null;
  if (total === 0) return 'Ninguém com esse nome na lista.';
  return total === 1 ? '1 pessoa encontrada.' : `${total} pessoas encontradas.`;
}
