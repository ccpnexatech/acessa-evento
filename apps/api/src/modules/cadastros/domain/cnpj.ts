/** CNPJ com os dois dígitos verificadores conferidos. Devolve só os números. Puro. */
export function cnpjValido(texto: string): string | null {
  const numeros = texto.replace(/\D/g, '');
  if (numeros.length !== 14 || /^(\d)\1{13}$/.test(numeros)) return null;
  const digito = (ate: number): number => {
    let soma = 0;
    for (let posicao = 0; posicao < ate; posicao++) soma += Number(numeros[posicao]) * ((ate - posicao - 1) % 8 + 2);
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  return digito(12) === Number(numeros[12]) && digito(13) === Number(numeros[13]) ? numeros : null;
}
