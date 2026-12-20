/**
 * Validador da cartela: cada par de texto e fundo que o kit desenha, com o
 * contraste mínimo do modo (4,5:1 no claro e no escuro, 7:1 no alto contraste;
 * 3:1 para bordas e preenchimentos que não são texto). Roda nos testes para
 * todas as chaves em todos os modos: uma cor que quebre a regra não sobe.
 */
import type { Cartela } from './gerar.ts';
import { contraste, hexParaLch } from './oklch.ts';

export interface Par {
  readonly frente: string;
  readonly atras: string;
  readonly minimo: number;
}

export interface Falha extends Par {
  readonly razao: number;
}

type Papel = Exclude<keyof Cartela, 'chave' | 'modo' | 'tintas'>;

export function pares(c: Cartela): Par[] {
  const texto = c.modo === 'alto-contraste' ? 7 : 4.5;
  const p = (frente: Papel, atras: Papel, minimo = texto): Par => ({ frente, atras, minimo });
  const lista: Par[] = [];
  for (const fundo of ['fundo', 'superficie', 'superficieSuave'] as const) {
    lista.push(p('texto', fundo), p('textoSuave', fundo), p('marca', fundo), p('sucesso', fundo), p('aviso', fundo), p('erro', fundo), p('vivo', fundo));
    lista.push(p('bordaControle', fundo, 3));
  }
  lista.push(
    p('sobreMarca', 'marca'), p('sobreMarca', 'marcaForte'), p('sobreMarcaSuave', 'marcaSuave'), p('marcaForte', 'marcaSuave'), p('marcaForte', 'marcaClara'),
    p('sobreDestaque', 'destaque'), p('texto', 'marcaSuave'), p('texto', 'marcaClara'),
    p('sucesso', 'sucessoSuave'), p('aviso', 'avisoSuave'), p('erro', 'erroSuave'), p('vivo', 'vivoSuave'),
    p('texto', 'sucessoSuave'), p('texto', 'avisoSuave'), p('texto', 'erroSuave'),
  );
  return lista;
}

/** Pares que falham. Lista vazia = cartela aprovada. */
export function validarCartela(c: Cartela): Falha[] {
  const falhas: Falha[] = [];
  for (const par of pares(c)) {
    const razao = contraste(c[par.frente as Papel], c[par.atras as Papel]);
    if (razao < par.minimo) falhas.push({ ...par, razao });
  }
  c.tintas.forEach((t, i) => {
    for (const [frente, cor] of [[`tintas.${i + 1}.texto`, t.texto], ['texto', c.texto]] as const) {
      const razao = contraste(cor, t.fundo);
      // O texto próprio da tinta pede 7:1 (selos pequenos); o texto comum, o mínimo do modo.
      const alvo = frente === 'texto' ? (c.modo === 'alto-contraste' ? 7 : 4.5) : 7;
      if (razao < alvo) falhas.push({ frente, atras: `tintas.${i + 1}`, minimo: alvo, razao });
    }
  });
  return falhas;
}

/** Distância perceptual (ΔE em OKLab, 0 a ~1). Abaixo de 0,1 duas cores se confundem. */
export function distancia(a: string, b: string): number {
  const p = hexParaLch(a);
  const q = hexParaLch(b);
  const ax = p.c * Math.cos((p.h * Math.PI) / 180);
  const ay = p.c * Math.sin((p.h * Math.PI) / 180);
  const bx = q.c * Math.cos((q.h * Math.PI) / 180);
  const by = q.c * Math.sin((q.h * Math.PI) / 180);
  return Math.hypot(p.l - q.l, ax - bx, ay - by);
}
