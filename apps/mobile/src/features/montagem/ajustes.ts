/** Os ajustes finos de cada peça. O evento guarda só o que mudou em relação ao que já vem pronto: "cupom.1=sim". Regras puras. */
export type Ajustes = readonly string[];

const valorDe = (ajustes: Ajustes, chave: string): string | undefined => ajustes.find((ajuste) => ajuste.startsWith(`${chave}=`))?.slice(chave.length + 1);
const comValor = (ajustes: Ajustes, chave: string, valor: string | null): string[] =>
  [...ajustes.filter((ajuste) => !ajuste.startsWith(`${chave}=`)), ...(valor === null ? [] : [`${chave}=${valor}`])];

export function estaLigado(ajustes: Ajustes, peca: string, posicao: number, padrao: boolean): boolean {
  const valor = valorDe(ajustes, `${peca}.${posicao}`);
  return valor === undefined ? padrao : valor === 'sim';
}

/** Voltar para o que já vinha pronto tira a linha, em vez de guardar outra. */
export const trocarAjuste = (ajustes: Ajustes, peca: string, posicao: number, padrao: boolean): string[] => {
  const novo = !estaLigado(ajustes, peca, posicao, padrao);
  return comValor(ajustes, `${peca}.${posicao}`, novo === padrao ? null : novo ? 'sim' : 'nao');
};

export const respostaEscolhida = (ajustes: Ajustes, peca: string): number => Number(valorDe(ajustes, `${peca}.escolha`) ?? 0);
export const escolherResposta = (ajustes: Ajustes, peca: string, posicao: number): string[] => comValor(ajustes, `${peca}.escolha`, posicao ? String(posicao) : null);
export const semAjustesDa = (ajustes: Ajustes, peca: string): string[] => ajustes.filter((ajuste) => !ajuste.startsWith(`${peca}.`));
