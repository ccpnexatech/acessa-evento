/** Regras puras do pagamento: método, número do cartão e o dígito verificador (Luhn). */
export type Metodo = 'pix' | 'cartao';

/** Só dígitos, agrupados de 4 em 4 para leitura. */
export const formatarCartao = (texto: string): string =>
  texto.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');

export function luhnValido(numero: string): boolean {
  const digitos = numero.replace(/\D/g, '');
  if (digitos.length < 13 || digitos.length > 19) return false;
  let soma = 0;
  for (let indice = 0; indice < digitos.length; indice++) {
    let digito = Number(digitos[digitos.length - 1 - indice]);
    if (indice % 2 === 1) {
      digito *= 2;
      if (digito > 9) digito -= 9;
    }
    soma += digito;
  }
  return soma % 10 === 0;
}
