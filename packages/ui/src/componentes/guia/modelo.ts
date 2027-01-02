/** Uma demonstração: cada campo, um exemplo, por que ele existe e onde a resposta aparece. */
export interface CampoDoGuia {
  readonly nome: string;
  readonly exemplo: string;
  readonly legenda: string;
  /** Onde a resposta aparece na ficha de baixo; `dono` é só para quem organiza. */
  readonly lugar: 'titulo' | 'frase' | 'etiqueta' | 'dono';
  readonly resultado: string;
}
export interface Guia {
  readonly titulo: string;
  readonly emCima?: string;
  readonly embaixo?: string;
  readonly onde: string;
  readonly campos: readonly CampoDoGuia[];
}

export const ALTURA_DO_PALCO = 614;
const ALTURA_DOS_CAMPOS = 236;
/** Alturas a partir do alto do palco, nas medidas do quadro (390 por 844). */
export const TOPO = { ficha: 20, campos: 66, legenda: 310, publico: 388 } as const;
const LUGAR = { titulo: 62, frase: 90, etiqueta: 143, dono: 190 } as const;

export const alturaDoCampo = (campos: number): number => ALTURA_DOS_CAMPOS / campos;

/** O que já apareceu em cada lugar até este passo: a última resposta vale. */
export const resultadoEm = ({ campos }: Guia, lugar: CampoDoGuia['lugar'], passo: number): string =>
  campos.reduce((ultimo, campo, indice) => (campo.lugar === lugar && passo > indice * 2 ? campo.resultado : ultimo), '');

/** Para onde a bolinha vai: o campo, o lugar onde ele aparece ou o sorriso do fim. */
export function bolinhaEm({ campos }: Guia, passo: number): { x: number; y: number } {
  if (passo >= campos.length * 2) return { x: 316, y: 312 };
  const indice = Math.floor(passo / 2);
  const altura = alturaDoCampo(campos.length);
  return { x: 323, y: passo % 2 ? TOPO.publico + LUGAR[campos[indice]?.lugar ?? 'titulo'] : TOPO.campos + indice * altura + (altura - 30) / 2 };
}
