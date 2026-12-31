/** A paleta fechada de chaves do evento e os 3 modos (ADR 0039). */
/** A paleta fechada: só estes nomes existem. Não há como acrescentar cor pelo app ou pela API. */
export const chaves = {
  tinta: '#101312',
  petroleo: '#0a5c69',
  azul: '#1d4ed8',
  verde: '#17663a',
  vinho: '#891847',
  laranja: '#a45803',
  roxo: '#6b2fb3',
  grafite: '#37424a',
  terracota: '#973023',
} as const;
export type NomeChave = keyof typeof chaves;
export const nomesDasChaves = Object.keys(chaves) as NomeChave[];
export const CHAVE_PADRAO: NomeChave = 'tinta';

export const modos = ['claro', 'escuro', 'alto-contraste'] as const;
export type Modo = (typeof modos)[number];

/** Nome desconhecido (ou ausente, ou um hex digitado) cai na chave padrão: não existe cor fora da lista. */
export function nomeValido(nome: unknown): NomeChave {
  return typeof nome === 'string' && Object.hasOwn(chaves, nome) ? (nome as NomeChave) : CHAVE_PADRAO;
}
