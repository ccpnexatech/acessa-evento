/** A arte do ingresso num pedaço maior da tela: mostra a parte do desenho (sem o canhoto) na largura toda, com o nome na letra dela. */
import { Image, View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { escalaDoNome, letraDaArte, LETRA_MAXIMA } from './NomeNaArte.tsx';

/** O desenho do ingresso mede 342 por 164; o canhoto cobre o que passa de 246. */
const DESENHO = { largura: 342, altura: 164, semCanhoto: 246 } as const;

interface Props {
  /** Sem nome, aparece só o desenho. */
  readonly nome?: string;
  readonly arte?: string | null | undefined;
  readonly tipo?: string | null | undefined;
  readonly largura: number;
  readonly altura: number;
  /** Onde o desenho começa; acima dele continua a cor de fundo. */
  readonly topo?: number;
  /** O nome é o título da tela. */
  readonly titulo?: boolean;
}

export function ArteAmpliada({ nome, arte, tipo, largura, altura, topo = 0, titulo = false }: Props) {
  const { fontes } = useTema();
  const desenho = ARTES[arteDoEvento(arte, tipo)];
  const escala = largura / DESENHO.semCanhoto;
  const faixa = { left: 0, top: 0, width: '100%', height: topo + 1 } as const;
  return (
    <View style={{ width: '100%', height: altura, overflow: 'hidden', backgroundColor: desenho.fundo }}>
      <View className="absolute" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Image source={desenho.imagem} accessible={false} style={{ position: 'absolute', left: 0, top: topo, width: DESENHO.largura * escala, height: DESENHO.altura * escala }} />
      </View>
      {desenho.toldo && topo ? <View className="absolute flex-row" style={faixa}>{Array.from({ length: 9 }, (_, lista) => <View key={lista} style={{ width: 28 * escala, height: topo + 1, backgroundColor: desenho.toldo?.[lista % 2] }} />)}</View> : null}
      {nome ? <View style={{ position: 'absolute', left: 20 * escala, top: topo + (18 + desenho.topo) * escala, width: (desenho.largura + 2) * escala }}>
        <Texto {...(titulo ? { accessibilityRole: 'header' as const } : {})} variante="tituloGrande" peso="800" maxFontSizeMultiplier={LETRA_MAXIMA} style={letraDaArte(desenho, fontes, escala * escalaDoNome(nome))}>{nome}</Texto>
      </View> : null}
    </View>
  );
}
