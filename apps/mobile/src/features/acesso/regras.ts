/** Validações do acesso sem senha, com a mensagem que a pessoa lê: regras puras. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/;

export const erroDoEmail = (email: string): string | null =>
  (EMAIL.test(email.trim()) ? null : 'Confira o e-mail. Ele precisa ter @ e um domínio, como nome@exemplo.com.br.');

export const erroDoCodigo = (codigo: string): string | null => (/^\d{6}$/.test(codigo) ? null : 'Código inválido. Confira os 6 números do e-mail.');

/** Só números, no máximo 6, enquanto a pessoa digita ou cola. */
export const limparCodigo = (texto: string): string => texto.replace(/\D/g, '').slice(0, 6);

export function erroDoNomeCracha(nome: string): string | null {
  const tamanho = nome.trim().length;
  return tamanho >= 3 && tamanho <= 60 ? null : 'Escreva o nome do crachá com 3 a 60 letras.';
}
