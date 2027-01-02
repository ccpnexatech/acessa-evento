/**
 * Todo texto do app passa por aqui: tipo do kit, cor da cartela e escala da
 * fonte do sistema. As telas escolhem variante e tom; nunca tamanho ou cor soltos.
 */
import { Text, useWindowDimensions } from 'react-native';
import type { TextProps } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { ESCALA_DA_LETRA } from '../../tema/resolucao.ts';
import { estiloDeTipo } from '../../tipos.ts';
import type { Peso, Variante } from '../../tipos.ts';
import type { Cartela } from '../../cor/gerar.ts';
import { aumentar, escalaQueCabe, respiroDaLetra } from './tamanhoDaLetra.ts';

export type Tom = 'branco' | 'texto' | 'fundo' | 'suave' | 'marca' | 'forte' | 'sobreMarca' | 'sobreMarcaSuave' | 'sobreDestaque' | 'sucesso' | 'aviso' | 'erro' | 'vivo';

const PAPEL: Readonly<Record<Exclude<Tom, 'branco'>, keyof Cartela>> = {
  texto: 'texto', fundo: 'fundo', suave: 'textoSuave', marca: 'marca', forte: 'marcaForte', sobreMarca: 'sobreMarca', sobreMarcaSuave: 'sobreMarcaSuave',
  sobreDestaque: 'sobreDestaque', sucesso: 'sucesso', aviso: 'aviso', erro: 'erro', vivo: 'vivo',
};

export interface PropsTexto extends TextProps {
  readonly variante?: Variante;
  readonly tom?: Tom;
  readonly peso?: Peso;
  readonly centro?: boolean;
  /** Dentro de um desenho de tamanho fixo: a letra do app e a do aparelho, juntas, crescem só até aqui. */
  readonly teto?: number;
}

export function Texto({ variante = 'corpo', tom = 'texto', peso, centro = false, teto, style, ...props }: PropsTexto) {
  const { cartela, fontes, letra } = useTema();
  const estilos = [estiloDeTipo(variante, fontes, peso), respiroDaLetra(variante), { color: tom === 'branco' ? '#ffffff' : cartela[PAPEL[tom]] as string }, centro && { textAlign: 'center' as const }, style];
  const tela = useWindowDimensions();
  const escala = escalaQueCabe(props.children, variante, estilos, Math.min(ESCALA_DA_LETRA[letra], teto ?? Infinity), tela);
  return <Text {...props} {...(teto ? { maxFontSizeMultiplier: Math.max(1, teto / escala) } : {})} style={escala === 1 ? estilos : [estilos, aumentar(estilos, escala)]} />;
}

/** Título de tela ou de seção: já sai com papel de cabeçalho para o leitor de tela. */
export function Titulo({ nivel = 'tela', ...props }: PropsTexto & { readonly nivel?: 'tela' | 'secao' | 'cartao' }) {
  const variante = nivel === 'tela' ? 'tituloGrande' : nivel === 'secao' ? 'titulo' : 'subtitulo';
  return <Texto accessibilityRole="header" variante={variante} {...props} />;
}
