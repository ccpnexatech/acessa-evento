/** A foto do evento: as mesmas regras da API (ADR 0045). Regras puras. */
const HTTPS = /^https:\/\/[^\s/]+\.[^\s]+$/;
const MAIOR_ENDERECO = 300;

/** O que falta para usar a foto, ou nulo quando está pronta. */
export function faltaNaFoto(endereco: string, descricao: string): string | null {
  if (!HTTPS.test(endereco.trim()) || endereco.trim().length > MAIOR_ENDERECO) return 'Cole o endereço da foto. Ele começa com https://';
  return descricao.trim().length < 5 ? 'Conte o que tem na foto.' : null;
}
