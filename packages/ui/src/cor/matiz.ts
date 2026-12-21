/**
 * Regras de matiz da cartela: destaque pelo ângulo de ouro, 5 tintas para
 * separar categorias e status de matiz fixo, puxado 8% para a chave.
 */
import type { Cartela, Tinta } from './cartela.ts';
import { contraste } from './contraste.ts';
import { lch } from './oklch.ts';

export const ANGULO_DE_OURO = 137.508;

export const STATUS = { sucesso: 150, aviso: 75, erro: 27, vivo: 45 } as const;

export const girar = (h: number, graus: number): number => (((h + graus) % 360) + 360) % 360;

/**
 * Matiz do destaque: a chave menos o ângulo de ouro. Se cair a menos de 35°
 * do verde de sucesso ou do vermelho de erro, é empurrado para fora dessa
 * faixa, para que um destaque nunca seja lido como "deu certo" ou "deu errado".
 */
export function matizDoDestaque(chave: number): number {
  let h = girar(chave, -ANGULO_DE_OURO);
  for (const status of [STATUS.sucesso, STATUS.erro]) {
    const d = ((h - status + 540) % 360) - 180;
    if (Math.abs(d) < 35) h = girar(status, d >= 0 ? 35 : -35);
  }
  return h;
}

/** Puxa o matiz de status 8% na direção da chave, salvo se a distância passar de 150°. */
export function puxar(chave: number, status: number): number {
  const d = ((chave - status + 540) % 360) - 180;
  return Math.abs(d) > 150 ? status : girar(status, 0.08 * d);
}

/** Como `ateContraste`, mas contra vários fundos de uma vez. */
export function ateTodos(l: number, c: number, h: number, fundos: readonly string[], alvo: number, direcao: 1 | -1): string {
  let luz = l;
  let cor = lch(luz, c, h);
  for (let i = 0; i < 200 && fundos.some((f) => contraste(cor, f) < alvo); i++) {
    luz = Math.max(0, Math.min(1, luz + direcao * 0.005));
    cor = lch(luz, c, h);
  }
  return cor;
}

export function tintas(h: number, gerar: (matiz: number) => Tinta): Cartela['tintas'] {
  return [0, 1, 2, 3, 4].map((i) => gerar(girar(h, -ANGULO_DE_OURO * i))) as unknown as Cartela['tintas'];
}

/** As cores de status (sucesso, aviso, erro, ao vivo), cada uma com a versão suave, pela regra de cada modo. */
export function coresDeStatus(status: (matiz: number) => readonly [string, string]) {
  const [sucesso, sucessoSuave] = status(STATUS.sucesso);
  const [aviso, avisoSuave] = status(STATUS.aviso);
  const [erro, erroSuave] = status(STATUS.erro);
  const [vivo, vivoSuave] = status(STATUS.vivo);
  return { sucesso, sucessoSuave, aviso, avisoSuave, erro, erroSuave, vivo, vivoSuave };
}
