/** O convite para ver como funciona: na cor do evento, com uma bolinha levando o que se escreve em cima para o que aparece embaixo. */
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { POENTE } from '../../marca.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { Anima } from '../movimento/Anima.tsx';

interface Props {
  readonly arte?: string | null | undefined;
  readonly tipo?: string | null | undefined;
  readonly segundos: number;
  readonly onPress: () => void;
}

const tracos = (
  <><View style={{ width: 46, height: 7, borderRadius: 4, backgroundColor: '#c9c9d1' }} /><View style={{ width: '62%', maxWidth: 66, height: 11, borderRadius: 6, backgroundColor: '#111113' }} /></>
);

export function CartaoComoFunciona({ arte, tipo, segundos, onPress }: Props) {
  const estreita = useWindowDimensions().width < 360;
  const desenho = ARTES[arteDoEvento(arte, tipo)];
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={`Veja como funciona, ${segundos} segundos`} onPress={onPress} style={[estilos.cartao, { backgroundColor: desenho.fundo }]}>
      <View style={estilos.texto}>
        <Texto variante="chamada" peso="700" teto={1.1} style={{ color: desenho.texto }}>Veja como funciona</Texto>
        <Texto variante="rotulo" teto={1.2} style={{ color: desenho.texto }}>{`${segundos} segundos`}</Texto>
      </View>
      <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[estilos.cena, estreita && estilos.cenaEstreita]}>
        <View style={estilos.ficha}>{tracos}</View>
        <View style={estilos.ficha}><Anima jeito="pisca" style={estilos.tracos}>{tracos}</Anima></View>
        <Anima jeito="leva" style={estilos.bolinha} />
      </View>
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  cartao: { minHeight: 156, padding: 16, paddingLeft: 20, borderRadius: 26, flexDirection: 'row', gap: 12, overflow: 'hidden' },
  texto: { flex: 1, justifyContent: 'space-between', paddingVertical: 4 },
  cena: { width: 134, gap: 12 },
  cenaEstreita: { width: 106 },
  ficha: { height: 56, borderRadius: 17, backgroundColor: '#ffffff', paddingHorizontal: 13, justifyContent: 'center', gap: 8 },
  tracos: { gap: 8 },
  bolinha: { position: 'absolute', right: 13, top: 17, width: 22, height: 22, borderRadius: 11, backgroundColor: POENTE.sol },
});
