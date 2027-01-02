/** O tamanho do nome no ingresso que está nascendo. */
/** Nome comprido ou com palavra longa usa letra menor, para caber ao lado do desenho. */
export function letraDoNome(nome: string): number {
  const maior = Math.max(0, ...nome.split(/\s+/).map((palavra) => palavra.length));
  return nome.length > 42 || maior > 14 ? 17 : nome.length > 24 || maior > 11 ? 20 : 24;
}
