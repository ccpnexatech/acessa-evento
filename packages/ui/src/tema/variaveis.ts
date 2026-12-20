/**
 * Variáveis de cor do Tailwind (ADR 0049): cada papel da cartela vira
 * `--cor-<papel>`, que as classes do preset do kit leem (`bg-superficie`,
 * `text-texto-suave`). O ProvedorKit aplica estas variáveis na raiz.
 */
import type { Cartela } from '../cor/gerar.ts';

type Papel = Exclude<keyof Cartela, 'chave' | 'modo' | 'tintas'>;

const emHifens = (nome: string): string => nome.replace(/[A-Z]/g, (letra) => `-${letra.toLowerCase()}`);

export function variaveisDaCartela(cartela: Cartela): Record<`--cor-${string}`, string> {
  const variaveis: Record<`--cor-${string}`, string> = {};
  for (const [papel, cor] of Object.entries(cartela)) {
    if (typeof cor !== 'string' || papel === 'chave' || papel === 'modo') continue;
    variaveis[`--cor-${emHifens(papel as Papel)}`] = cor;
  }
  return variaveis;
}
