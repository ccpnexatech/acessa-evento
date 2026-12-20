/**
 * Todo texto do app passa por aqui: tipo do kit, cor da cartela e escala da
 * fonte do sistema. As telas escolhem variante e tom; nunca tamanho ou cor soltos.
 */
import { Text } from 'react-native';
import type { TextProps } from 'react-native';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { estiloDeTipo } from '../../tipos.ts';
import type { Peso, Variante } from '../../tipos.ts';
import type { Cartela } from '../../cor/gerar.ts';

export type Tom = 'texto' | 'fundo' | 'suave' | 'marca' | 'forte' | 'sobreMarca' | 'sobreMarcaSuave' | 'sobreDestaque' | 'sucesso' | 'aviso' | 'erro' | 'vivo';

const PAPEL: Readonly<Record<Tom, keyof Cartela>> = {
  texto: 'texto', fundo: 'fundo', suave: 'textoSuave', marca: 'marca', forte: 'marcaForte', sobreMarca: 'sobreMarca', sobreMarcaSuave: 'sobreMarcaSuave',
  sobreDestaque: 'sobreDestaque', sucesso: 'sucesso', aviso: 'aviso', erro: 'erro', vivo: 'vivo',
};

export interface PropsTexto extends TextProps {
  readonly variante?: Variante;
  readonly tom?: Tom;
  readonly peso?: Peso;
  readonly centro?: boolean;
}

export function Texto({ variante = 'corpo', tom = 'texto', peso, centro = false, style, ...props }: PropsTexto) {
  const { cartela, fontes } = useTema();
  return <Text {...props} style={[estiloDeTipo(variante, fontes, peso), { color: cartela[PAPEL[tom]] as string }, centro && { textAlign: 'center' }, style]} />;
}

/** Título de tela ou de seção: já sai com papel de cabeçalho para o leitor de tela. */
export function Titulo({ nivel = 'tela', ...props }: PropsTexto & { readonly nivel?: 'tela' | 'secao' | 'cartao' }) {
  const variante = nivel === 'tela' ? 'tituloGrande' : nivel === 'secao' ? 'titulo' : 'subtitulo';
  return <Texto accessibilityRole="header" variante={variante} {...props} />;
}
