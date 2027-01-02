/** O símbolo do Picote que nasce pequeno e cresce até virar a página da abertura. No fim, o desenho é igual ao da página parada. */
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Easing, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { POENTE } from '../../marca.ts';
import { Anima } from '../movimento/Anima.tsx';
import { ChaoQueAbre } from './ChaoQueAbre.tsx';
import { SORRISO } from './sorriso.ts';

/** Na página de 390, o sorriso fica deslocado: a caixa dele é bem maior que a tela. */
const SORRISO_NA_PAGINA = { left: -253, top: 280, width: 900, height: 460 } as const;

interface Props { readonly largura: number; readonly altura: number; readonly centro: number; readonly escala: number }

export function SimboloQueCresce({ largura, altura, centro, escala }: Props) {
  const tempo = useSharedValue(0);
  useEffect(() => { tempo.value = withTiming(1, { duration: 1700, easing: Easing.linear }); }, [tempo]);
  const alcance = Math.hypot(largura / 2, altura - centro) / escala + 20;
  return (
    <View style={[StyleSheet.absoluteFill, estilos.pagina]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <ChaoQueAbre tempo={tempo} largura={largura} altura={altura} centro={centro} escala={escala} alcance={alcance} />
      <View style={{ position: 'absolute', left: (largura - 390 * escala) / 2, top: 0, width: 390, height: 844, transformOrigin: [0, 0, 0], transform: [{ scale: escala }] }}>
        <Anima jeito="sorrisoCresce" style={[estilos.sorriso, SORRISO_NA_PAGINA]}><Svg width={900} height={460} viewBox="0 324 900 460"><Path d={SORRISO} fill={POENTE.vinho} /></Svg></Anima>
        <Anima jeito="solCresce" style={estilos.sol} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pagina: { backgroundColor: POENTE.papel, overflow: 'hidden' },
  sorriso: { position: 'absolute', transformOrigin: [0, 0, 0] },
  sol: { position: 'absolute', left: 43, top: 130, width: 304, height: 304, borderRadius: 152, backgroundColor: POENTE.sol },
});
