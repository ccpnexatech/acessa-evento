/**
 * Gerador da cartela (ADR 0039). Uma chave da paleta fechada gera todas as
 * cores do app nos 3 modos. Ninguém escolhe cor solta: o organizador escolhe
 * um nome da lista, e o gerador deriva o resto em OKLCH, ajustando só a
 * luminosidade até cada par de texto e fundo passar o contraste exigido.
 *
 * - destaque: matiz da chave menos o ângulo de ouro (137,508°);
 * - 5 tintas: passos do ângulo de ouro a partir da chave, para separar
 *   categorias (trilhas, salas) sem repetir cor;
 * - status (sucesso, aviso, erro, ao vivo): matiz fixo, puxado 8% para a chave
 *   para conversar com ela, exceto quando ficaria longe demais do sentido.
 */
import type { Cartela } from './cartela.ts';
import { nomeValido } from './chaves.ts';
import type { Modo } from './chaves.ts';
import { altoContraste } from './modoAltoContraste.ts';
import { claro } from './modoClaro.ts';
import { escuro } from './modoEscuro.ts';

export { CHAVE_PADRAO, chaves, modos, nomesDasChaves, nomeValido } from './chaves.ts';
export type { Modo, NomeChave } from './chaves.ts';
export type { Cartela, Tinta } from './cartela.ts';
export { ANGULO_DE_OURO, matizDoDestaque } from './matiz.ts';

const cache = new Map<string, Cartela>();

export function gerarCartela(nome: unknown, modo: Modo): Cartela {
  const chave = nomeValido(nome);
  const id = `${chave}:${modo}`;
  let cartela = cache.get(id);
  if (!cartela) {
    cartela = modo === 'claro' ? claro(chave) : modo === 'escuro' ? escuro(chave) : altoContraste(chave);
    cache.set(id, cartela);
  }
  return cartela;
}
