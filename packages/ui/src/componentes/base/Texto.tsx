/**
 * Todo texto do app passa por aqui: tipo do kit, cor da cartela e escala da
 * fonte do sistema. As telas escolhem variante e tom; nunca tamanho ou cor soltos.
 */
import { StyleSheet, Text } from 'react-native';
import type { StyleProp, TextProps, TextStyle } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { ESCALA_DA_LETRA } from '../../tema/resolucao.ts';
import { estiloDeTipo } from '../../tipos.ts';
import type { Peso, Variante } from '../../tipos.ts';
import type { Cartela } from '../../cor/gerar.ts';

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
}

/** A letra escolhida no app aumenta tamanho e linha juntos, por cima do tamanho do aparelho. */
function aumentar(estilos: StyleProp<TextStyle>, escala: number): TextStyle {
  const { fontSize, lineHeight } = StyleSheet.flatten(estilos) ?? {};
  return { ...(fontSize ? { fontSize: fontSize * escala } : {}), ...(typeof lineHeight === 'number' ? { lineHeight: lineHeight * escala } : {}) };
}

export function Texto({ variante = 'corpo', tom = 'texto', peso, centro = false, style, ...props }: PropsTexto) {
  const { cartela, fontes, letra } = useTema();
  const estilos = [estiloDeTipo(variante, fontes, peso), { color: tom === 'branco' ? '#ffffff' : cartela[PAPEL[tom]] as string }, centro && { textAlign: 'center' as const }, style];
  return <Text {...props} style={letra === 'normal' ? estilos : [estilos, aumentar(estilos, ESCALA_DA_LETRA[letra])]} />;
}

/** Título de tela ou de seção: já sai com papel de cabeçalho para o leitor de tela. */
export function Titulo({ nivel = 'tela', ...props }: PropsTexto & { readonly nivel?: 'tela' | 'secao' | 'cartao' }) {
  const variante = nivel === 'tela' ? 'tituloGrande' : nivel === 'secao' ? 'titulo' : 'subtitulo';
  return <Texto accessibilityRole="header" variante={variante} {...props} />;
}
