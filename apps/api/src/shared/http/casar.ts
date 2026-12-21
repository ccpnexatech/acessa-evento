/** Casa um caminho com um padrão `/eventos/:slug`: devolve os parâmetros, ou null se não casa. */
export function casar(padrao: readonly string[], caminho: readonly string[]): Record<string, string> | null {
  if (padrao.length !== caminho.length) return null;
  const parametros: Record<string, string> = {};
  for (const [posicao, esperado] of padrao.entries()) {
    const recebido = caminho[posicao] ?? '';
    if (esperado.startsWith(':')) {
      let valor: string;
      try {
        valor = decodeURIComponent(recebido);
      } catch {
        return null;
      }
      if (!valor || valor.includes('/')) return null;
      parametros[esperado.slice(1)] = valor;
    } else if (esperado !== recebido) {
      return null;
    }
  }
  return parametros;
}
