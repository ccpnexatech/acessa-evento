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
import { ateContraste, contraste, hexParaLch, lch } from './oklch.ts';

export const ANGULO_DE_OURO = 137.508;

/** A paleta fechada: só estes nomes existem. Não há como acrescentar cor pelo app ou pela API. */
export const chaves = {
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
export const CHAVE_PADRAO: NomeChave = 'petroleo';

export const modos = ['claro', 'escuro', 'alto-contraste'] as const;
export type Modo = (typeof modos)[number];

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

const STATUS = { sucesso: 150, aviso: 75, erro: 27, vivo: 45 } as const;

const girar = (h: number, graus: number): number => (((h + graus) % 360) + 360) % 360;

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
function puxar(chave: number, status: number): number {
  const d = ((chave - status + 540) % 360) - 180;
  return Math.abs(d) > 150 ? status : girar(status, 0.08 * d);
}

/** Como `ateContraste`, mas contra vários fundos de uma vez. */
function ateTodos(l: number, c: number, h: number, fundos: readonly string[], alvo: number, direcao: 1 | -1): string {
  let luz = l;
  let cor = lch(luz, c, h);
  for (let i = 0; i < 200 && fundos.some((f) => contraste(cor, f) < alvo); i++) {
    luz = Math.max(0, Math.min(1, luz + direcao * 0.005));
    cor = lch(luz, c, h);
  }
  return cor;
}

function tintas(h: number, gerar: (matiz: number) => Tinta): Cartela['tintas'] {
  return [0, 1, 2, 3, 4].map((i) => gerar(girar(h, -ANGULO_DE_OURO * i))) as unknown as Cartela['tintas'];
}

function claro(nome: NomeChave): Cartela {
  const { l: l0, c: c0, h } = hexParaLch(chaves[nome]);
  const fundo = lch(0.975, 0.004, h);
  const superficie = '#ffffff';
  const superficieSuave = lch(0.935, 0.008, h);
  const marcaSuave = lch(0.93, 0.04, h);
  const sobreMarcaSuave = ateContraste(0.38, Math.min(c0, 0.08), h, marcaSuave, 7);
  const status = (hs: number): readonly [string, string] => {
    const matiz = puxar(h, hs);
    const suave = lch(0.95, 0.04, matiz);
    return [ateTodos(0.55, 0.14, matiz, [superficieSuave, suave], 4.6, -1), suave];
  };
  const [sucesso, sucessoSuave] = status(STATUS.sucesso);
  const [aviso, avisoSuave] = status(STATUS.aviso);
  const [erro, erroSuave] = status(STATUS.erro);
  const [vivo, vivoSuave] = status(STATUS.vivo);
  const texto = lch(0.18, 0.012, h);
  return {
    chave: nome, modo: 'claro',
    fundo, superficie, superficieSuave, texto,
    textoSuave: ateTodos(0.5, 0.012, h, [superficieSuave, fundo], 4.6, -1),
    borda: lch(0.9, 0.01, h),
    bordaControle: ateTodos(0.6, 0.015, h, [fundo, superficie], 3, -1),
    marca: ateTodos(l0, c0, h, [fundo, superficie, superficieSuave], 4.6, -1),
    sobreMarca: '#ffffff',
    marcaClara: lch(0.965, 0.02, h),
    marcaSuave, sobreMarcaSuave,
    marcaForte: ateTodos(Math.min(l0, 0.4) - 0.04, c0, h, ['#ffffff', marcaSuave], 7, -1),
    destaque: lch(0.8, 0.16, matizDoDestaque(h)),
    sobreDestaque: texto,
    sucesso, sucessoSuave, aviso, avisoSuave, erro, erroSuave, vivo, vivoSuave,
    tintas: tintas(h, (m) => {
      const f = lch(0.95, 0.035, m);
      return { fundo: f, texto: ateContraste(0.4, 0.07, m, f, 7) };
    }),
    foco: '#1b5fd1',
  };
}

function escuro(nome: NomeChave): Cartela {
  const { c: c0, h } = hexParaLch(chaves[nome]);
  const fundo = lch(0.16, 0.008, h);
  const superficie = lch(0.21, 0.01, h);
  const superficieSuave = lch(0.27, 0.012, h);
  const marcaSuave = lch(0.32, 0.05, h);
  const sobreMarcaSuave = ateContraste(0.85, 0.06, h, marcaSuave, 7, 1);
  const status = (hs: number): readonly [string, string] => {
    const matiz = puxar(h, hs);
    const suave = lch(0.28, 0.05, matiz);
    return [ateTodos(0.75, 0.12, matiz, [fundo, superficieSuave, suave], 4.6, 1), suave];
  };
  const [sucesso, sucessoSuave] = status(STATUS.sucesso);
  const [aviso, avisoSuave] = status(STATUS.aviso);
  const [erro, erroSuave] = status(STATUS.erro);
  const [vivo, vivoSuave] = status(STATUS.vivo);
  return {
    chave: nome, modo: 'escuro',
    fundo, superficie, superficieSuave,
    texto: lch(0.96, 0.006, h),
    textoSuave: ateTodos(0.7, 0.01, h, [fundo, superficie, superficieSuave], 4.6, 1),
    borda: lch(0.33, 0.012, h),
    bordaControle: ateTodos(0.55, 0.015, h, [fundo, superficie], 3, 1),
    marca: ateTodos(0.78, Math.min(c0, 0.14), h, [fundo, superficie, superficieSuave], 4.6, 1),
    sobreMarca: fundo,
    marcaClara: lch(0.24, 0.03, h),
    marcaSuave, sobreMarcaSuave,
    marcaForte: sobreMarcaSuave,
    destaque: lch(0.84, 0.14, matizDoDestaque(h)),
    sobreDestaque: lch(0.18, 0.012, h),
    sucesso, sucessoSuave, aviso, avisoSuave, erro, erroSuave, vivo, vivoSuave,
    tintas: tintas(h, (m) => {
      const f = lch(0.3, 0.04, m);
      return { fundo: f, texto: ateContraste(0.88, 0.05, m, f, 7, 1) };
    }),
    foco: '#8ab4ff',
  };
}

function altoContraste(nome: NomeChave): Cartela {
  const { c: c0, h } = hexParaLch(chaves[nome]);
  const branco = '#ffffff';
  const superficieSuave = lch(0.95, 0, h);
  const marcaSuave = lch(0.95, 0.02, h);
  const status = (hs: number): readonly [string, string] => [ateTodos(0.4, 0.12, hs, [branco, superficieSuave], 7, -1), branco];
  const [sucesso, sucessoSuave] = status(STATUS.sucesso);
  const [aviso, avisoSuave] = status(STATUS.aviso);
  const [erro, erroSuave] = status(STATUS.erro);
  const [vivo, vivoSuave] = status(STATUS.vivo);
  return {
    chave: nome, modo: 'alto-contraste',
    fundo: branco, superficie: branco, superficieSuave,
    texto: '#000000',
    textoSuave: ateTodos(0.3, 0, h, [branco, superficieSuave], 10, -1),
    borda: '#000000',
    bordaControle: '#000000',
    marca: ateTodos(0.35, c0, h, [branco, superficieSuave, marcaSuave], 10, -1),
    sobreMarca: branco,
    marcaClara: branco,
    marcaSuave,
    sobreMarcaSuave: ateTodos(0.3, c0, h, [marcaSuave, branco], 10, -1),
    marcaForte: ateTodos(0.25, c0, h, [branco, marcaSuave], 12, -1),
    destaque: lch(0.86, 0.17, matizDoDestaque(h)),
    sobreDestaque: '#000000',
    sucesso, sucessoSuave, aviso, avisoSuave, erro, erroSuave, vivo, vivoSuave,
    tintas: tintas(h, () => ({ fundo: branco, texto: '#000000' })),
    foco: '#0000ee',
  };
}

const cache = new Map<string, Cartela>();

/** Nome desconhecido (ou ausente, ou um hex digitado) cai na chave padrão: não existe cor fora da lista. */
export function nomeValido(nome: unknown): NomeChave {
  return typeof nome === 'string' && Object.hasOwn(chaves, nome) ? (nome as NomeChave) : CHAVE_PADRAO;
}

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
