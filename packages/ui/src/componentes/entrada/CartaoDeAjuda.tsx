/** Um recurso de acessibilidade para marcar: o desenho grande, o nome e um certo quando escolhido. */
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { Icone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { Transita } from '../movimento/Transita.tsx';

/* eslint-disable @typescript-eslint/no-require-imports -- imagem estática: o empacotador só resolve com require literal. */
const AJUDAS = {
  libras: { cor: '#0b5a41', desenho: require('../../../entrada/ajuda-libras.png') as ImageSourcePropType },
  legenda: { cor: '#c23a05', desenho: require('../../../entrada/ajuda-legenda.png') as ImageSourcePropType },
  audiodescricao: { cor: '#3b3f8f', desenho: require('../../../entrada/ajuda-audiodescricao.png') as ImageSourcePropType },
  acesso_sem_degraus: { cor: '#146b6b', desenho: require('../../../entrada/ajuda-degraus.png') as ImageSourcePropType },
  acompanhante: { cor: '#7a1f3d', desenho: require('../../../entrada/ajuda-acompanhante.png') as ImageSourcePropType },
  lugar_calmo: { cor: '#5b3a86', desenho: require('../../../entrada/ajuda-calmo.png') as ImageSourcePropType },
} as const;
/* eslint-enable @typescript-eslint/no-require-imports */

interface Props {
  readonly ajuda: keyof typeof AJUDAS;
  readonly rotulo: string;
  readonly ligado: boolean;
  readonly onMudar: (ligado: boolean) => void;
}

export function CartaoDeAjuda({ ajuda, rotulo, ligado, onMudar }: Props) {
  const estreita = useWindowDimensions().width < 380;
  const { cor, desenho } = AJUDAS[ajuda];
  return (
    <Tocavel accessibilityRole="checkbox" accessibilityLabel={rotulo} accessibilityState={{ checked: ligado }} vibracao="selecao" onPress={() => onMudar(!ligado)}>
      <View style={[estilos.cartao, { backgroundColor: cor }]}>
        <Transita muda={['transform']} duracao={420} curva="senta" style={[estilos.desenho, { transform: [{ scale: ligado ? 1.18 : 1 }, { rotate: ligado ? '-6deg' : '0deg' }] }]}><Image source={desenho} accessible={false} style={estilos.imagem} /></Transita>
        <Transita muda={['transform']} duracao={320} curva="bola" style={[estilos.marca, { transform: [{ scale: ligado ? 1 : 0 }] }]}><Icone nome="certo" tamanho={20} cor="#111113" /></Transita>
        <Texto variante="subtitulo" tom="branco" teto={estreita && rotulo.length > 12 ? 1 : 1.2} style={estreita && rotulo.length > 12 ? { fontSize: 15, letterSpacing: -0.4 } : undefined}>{rotulo}</Texto>
      </View>
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  cartao: { minHeight: 120, justifyContent: 'flex-end', overflow: 'hidden', borderRadius: 26, paddingLeft: 16, paddingRight: 8, paddingTop: 84, paddingBottom: 13 },
  desenho: { position: 'absolute', right: 2, top: 0 },
  imagem: { width: 96, height: 96 },
  marca: { position: 'absolute', left: 13, top: 13, width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff' },
});
