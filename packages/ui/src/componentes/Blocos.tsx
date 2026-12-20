/**
 * Blocos de conteúdo do kit: cartão, selo, aviso, linha de lista, seção,
 * carregando e estados de tela (vazio, erro, sem internet, sem permissão).
 */
import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import { useTema } from '../tema/ProvedorKit.tsx';
import { Botao } from './Botao.tsx';
import { Icone } from './Icone.tsx';
import type { NomeIcone } from './Icone.tsx';
import { Texto, Titulo } from './Texto.tsx';
import { Tocavel } from './Tocavel.tsx';

/** Cartão sobre o fundo. No alto contraste ganha borda, para não sumir. */
export function Cartao({ children, destaque = false, style, testID }: { readonly children: ReactNode; readonly destaque?: boolean; readonly style?: StyleProp<ViewStyle>; readonly testID?: string }) {
  const { cartela: c, modo } = useTema();
  const borda = modo === 'alto-contraste' ? { borderWidth: 2, borderColor: c.texto } : destaque ? { borderWidth: 2, borderColor: c.marca } : { borderWidth: StyleSheet.hairlineWidth, borderColor: c.borda };
  return <View {...(testID ? { testID } : {})} style={[estilos.cartao, { backgroundColor: c.superficie }, borda, style]}>{children}</View>;
}

export type TomSelo = 'marca' | 'sucesso' | 'aviso' | 'erro' | 'vivo' | 'neutro' | 1 | 2 | 3 | 4 | 5;

/** Selo curto (Libras, Ao vivo, Esgotado). Sempre com texto; ícone opcional. */
export function Selo({ rotulo, tom = 'marca', icone }: { readonly rotulo: string; readonly tom?: TomSelo; readonly icone?: NomeIcone }) {
  const { cartela: c, modo } = useTema();
  const [fundo, texto] = typeof tom === 'number'
    ? [c.tintas[tom - 1]?.fundo ?? c.marcaSuave, c.tintas[tom - 1]?.texto ?? c.sobreMarcaSuave]
    : tom === 'marca' ? [c.marcaSuave, c.sobreMarcaSuave]
      : tom === 'neutro' ? [c.superficieSuave, c.texto]
        : [c[`${tom}Suave`], c[tom]];
  return (
    <View style={[estilos.selo, { backgroundColor: fundo }, modo === 'alto-contraste' && { borderWidth: 1, borderColor: c.texto }]}>
      {icone ? <Icone nome={icone} tamanho={16} cor={texto} /> : null}
      <Texto variante="rotulo" style={{ color: texto }}>{rotulo}</Texto>
    </View>
  );
}

/** Faixa de aviso com ícone, título e texto. Fala ao aparecer quando é erro. */
export function Aviso({ tom = 'info', titulo, children, acao }: { readonly tom?: 'info' | 'sucesso' | 'aviso' | 'erro'; readonly titulo: string; readonly children?: ReactNode; readonly acao?: ReactNode }) {
  const { cartela: c, modo } = useTema();
  const fundo = tom === 'info' ? c.marcaClara : c[`${tom}Suave`];
  const cor = tom === 'info' ? c.marcaForte : c[tom];
  const icone: NomeIcone = tom === 'info' ? 'info' : tom === 'sucesso' ? 'sucesso' : tom === 'aviso' ? 'aviso' : 'erro';
  return (
    <View
      accessibilityRole={tom === 'erro' ? 'alert' : undefined}
      style={[estilos.aviso, { backgroundColor: fundo, borderLeftColor: cor }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: c.texto }]}
    >
      <Icone nome={icone} cor={cor} />
      <View style={estilos.flex}>
        <Texto variante="corpoForte" style={{ color: cor }}>{titulo}</Texto>
        {typeof children === 'string' ? <Texto>{children}</Texto> : children}
        {acao}
      </View>
    </View>
  );
}

/** Linha de lista tocável: ícone, título, descrição e seta. */
export function Linha({ titulo, descricao, icone, onPress, direita, testID }: {
  readonly titulo: string;
  readonly descricao?: string;
  readonly icone?: NomeIcone;
  readonly onPress: () => void;
  readonly direita?: ReactNode;
  readonly testID?: string;
}) {
  const { cartela: c } = useTema();
  return (
    <Tocavel
      accessibilityRole="button"
      accessibilityLabel={titulo}
      {...(descricao ? { accessibilityHint: descricao } : {})}
      onPress={onPress}
      {...(testID ? { testID } : {})}
      style={({ pressed }) => [estilos.linha, { backgroundColor: pressed ? c.superficieSuave : 'transparent' }]}
    >
      {icone ? <View style={[estilos.iconeLinha, { backgroundColor: c.marcaSuave }]}><Icone nome={icone} cor={c.sobreMarcaSuave} /></View> : null}
      <View style={estilos.flex}>
        <Texto variante="corpoForte">{titulo}</Texto>
        {descricao ? <Texto variante="legenda" tom="suave">{descricao}</Texto> : null}
      </View>
      {direita ?? <Icone nome="seguir" cor={c.textoSuave} />}
    </Tocavel>
  );
}

/** Seção com título; agrupa cartões e linhas. */
export function Secao({ titulo, children, acao }: { readonly titulo: string; readonly children: ReactNode; readonly acao?: ReactNode }) {
  return (
    <View style={estilos.secao}>
      <View style={estilos.cabecalhoSecao}>
        <Titulo nivel="secao" style={estilos.flex}>{titulo}</Titulo>
        {acao}
      </View>
      {children}
    </View>
  );
}

/** Carregando com texto dito e escrito: nunca um giro mudo. */
export function Carregando({ rotulo = 'Carregando' }: { readonly rotulo?: string }) {
  const { cartela: c } = useTema();
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={rotulo} style={estilos.carregando}>
      <ActivityIndicator color={c.marca} size="large" accessibilityElementsHidden importantForAccessibility="no" />
      <Texto tom="suave" centro>{rotulo}</Texto>
    </View>
  );
}

export type TipoEstado = 'vazio' | 'erro' | 'semInternet' | 'semPermissao' | 'sucesso';
const ICONE_ESTADO: Readonly<Record<TipoEstado, NomeIcone>> = { vazio: 'info', erro: 'aviso', semInternet: 'semInternet', semPermissao: 'cadeado', sucesso: 'sucesso' };

/** Estado de tela: diz o que houve e qual é a saída. Toda tela que carrega dados tem os cinco. */
export function EstadoTela({ tipo, titulo, texto, rotuloAcao, onAcao, ilustracao }: {
  readonly tipo: TipoEstado;
  readonly titulo: string;
  readonly texto?: string;
  readonly rotuloAcao?: string;
  readonly onAcao?: () => void;
  /** Gravura do app no lugar do ícone (xilo). */
  readonly ilustracao?: ReactNode;
}) {
  const { cartela: c } = useTema();
  const cor = tipo === 'erro' ? c.erro : tipo === 'sucesso' ? c.sucesso : c.marcaForte;
  return (
    <View style={estilos.estado} testID={`estado-${tipo}`}>
      {ilustracao ?? <View style={[estilos.iconeEstado, { backgroundColor: c.marcaSuave }]}><Icone nome={ICONE_ESTADO[tipo]} tamanho={32} cor={cor} /></View>}
      <Titulo nivel="secao" centro>{titulo}</Titulo>
      {texto ? <Texto variante="corpoGrande" tom="suave" centro>{texto}</Texto> : null}
      {rotuloAcao && onAcao ? <Botao variante="secundario" rotulo={rotuloAcao} onPress={onAcao} /> : null}
    </View>
  );
}

export function Divisor() {
  const { cartela: c } = useTema();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.borda }} />;
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  cartao: { borderRadius: raio.lg, padding: espaco['4'], gap: espaco['3'] },
  selo: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: espaco['1'], paddingHorizontal: espaco['3'], paddingVertical: espaco['1'], borderRadius: raio.pill },
  aviso: { flexDirection: 'row', gap: espaco['3'], padding: espaco['4'], borderRadius: raio.md, borderLeftWidth: 4 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco['3'], minHeight: tamanho.touchLg + 8, paddingVertical: espaco['2'], paddingHorizontal: espaco['2'], borderRadius: raio.md },
  iconeLinha: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  secao: { gap: espaco['3'] },
  cabecalhoSecao: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'] },
  carregando: { alignItems: 'center', gap: espaco['3'], paddingVertical: espaco['8'] },
  estado: { alignItems: 'center', gap: espaco['3'], paddingVertical: espaco['8'], paddingHorizontal: espaco['4'] },
  iconeEstado: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
});
