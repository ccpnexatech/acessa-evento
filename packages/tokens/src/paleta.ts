/**
 * Paleta fechada da aparência do evento (ADR 0011, 0029 e 0039). Os valores vêm do
 * gerador do kit (`@acessa-evento/ui`), que é a única fonte de cor. O organizador escolhe
 * o nome de duas cores; o valor de cada uma em cada tema mora aqui e é conferido
 * pelo teste de contraste. Assim nenhuma escolha consegue deixar um texto ilegível.
 *
 * `fundo` é a cor da marca (botão, faixa do topo); `texto` é o que se escreve sobre ela.
 */
import type { Tema } from './tokens.ts';

export const nomesDaPaleta = ['azul', 'verde', 'vinho', 'laranja', 'roxo', 'grafite', 'petroleo', 'terracota', 'tinta'] as const;
export type NomeDaPaleta = (typeof nomesDaPaleta)[number];

export interface CorDaPaleta {
  readonly fundo: string;
  readonly texto: string;
}

export const paleta: Readonly<Record<Tema, Readonly<Record<NomeDaPaleta, CorDaPaleta>>>> = {
  // Gerado por packages/ui/scripts/sincronizar-tokens.ts a partir das chaves do kit. Não edite à mão.
  'light': {
    tinta: { fundo: '#101312', texto: '#ffffff' },
    petroleo: { fundo: '#0a5c69', texto: '#ffffff' },
    azul: { fundo: '#1d4ed8', texto: '#ffffff' },
    verde: { fundo: '#17663a', texto: '#ffffff' },
    vinho: { fundo: '#891847', texto: '#ffffff' },
    laranja: { fundo: '#9e5504', texto: '#ffffff' },
    roxo: { fundo: '#6b2fb3', texto: '#ffffff' },
    grafite: { fundo: '#37424a', texto: '#ffffff' },
    terracota: { fundo: '#973023', texto: '#ffffff' },
  },
  'dark': {
    tinta: { fundo: '#e8eceb', texto: '#0a0e0d' },
    petroleo: { fundo: '#7ec4d3', texto: '#090e0f' },
    azul: { fundo: '#94b6fe', texto: '#0c0d11' },
    verde: { fundo: '#81cb99', texto: '#0b0e0c' },
    vinho: { fundo: '#ff90b1', texto: '#100c0d' },
    laranja: { fundo: '#f4a260', texto: '#100c0a' },
    roxo: { fundo: '#c3a4ff', texto: '#0e0d10' },
    grafite: { fundo: '#acb9c3', texto: '#0a0e10' },
    terracota: { fundo: '#fe9785', texto: '#110c0b' },
  },
  'alto-contraste': {
    tinta: { fundo: '#020403', texto: '#ffffff' },
    petroleo: { fundo: '#023e48', texto: '#ffffff' },
    azul: { fundo: '#0119a9', texto: '#ffffff' },
    verde: { fundo: '#004120', texto: '#ffffff' },
    vinho: { fundo: '#6f0135', texto: '#ffffff' },
    laranja: { fundo: '#582c01', texto: '#ffffff' },
    roxo: { fundo: '#4c018b', texto: '#ffffff' },
    grafite: { fundo: '#2f3a41', texto: '#ffffff' },
    terracota: { fundo: '#720700', texto: '#ffffff' },
  },
};

/** Cor da paleta pelo nome guardado na API; nome desconhecido (ou ausente) cai no padrão do app. */
export function corDaPaleta(tema: Tema, nome: unknown, padrao: NomeDaPaleta = 'petroleo'): CorDaPaleta {
  const chave = (nomesDaPaleta as readonly unknown[]).includes(nome) ? (nome as NomeDaPaleta) : padrao;
  return paleta[tema][chave];
}
