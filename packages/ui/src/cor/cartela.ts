/** Os papéis de cor que o kit entrega às peças, gerados para cada chave e modo. */
import type { Modo, NomeChave } from './chaves.ts';

export interface Tinta {
  readonly fundo: string;
  readonly texto: string;
}

export interface Cartela {
  readonly chave: NomeChave;
  readonly modo: Modo;
  /** Fundo da tela. */
  readonly fundo: string;
  /** Cartões e folhas sobre o fundo. */
  readonly superficie: string;
  /** Pressionado, trilhos, campos. A superfície mais escura (no claro) em que texto aparece. */
  readonly superficieSuave: string;
  readonly texto: string;
  readonly textoSuave: string;
  /** Divisória decorativa. Nunca a única borda de um controle. */
  readonly borda: string;
  /** Fundo da aba de texto escolhida: um cinza acima do fundo da tela. */
  readonly trilho: string;
  /** Chave desligada. */
  readonly desligado: string;
  /** Borda de campo e botão secundário: 3:1 contra o fundo. */
  readonly bordaControle: string;
  readonly marca: string;
  readonly sobreMarca: string;
  readonly marcaClara: string;
  readonly marcaSuave: string;
  readonly sobreMarcaSuave: string;
  /** Marca pressionada e texto de marca sobre fundos claros. */
  readonly marcaForte: string;
  readonly destaque: string;
  readonly sobreDestaque: string;
  readonly sucesso: string;
  readonly sucessoSuave: string;
  readonly aviso: string;
  readonly avisoSuave: string;
  readonly erro: string;
  readonly erroSuave: string;
  readonly vivo: string;
  readonly vivoSuave: string;
  readonly tintas: readonly [Tinta, Tinta, Tinta, Tinta, Tinta];
  /** Anel de foco: azul fixo, igual em todos os eventos. */
  readonly foco: string;
}
