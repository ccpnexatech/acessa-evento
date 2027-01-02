/** Os dois furos do picote. Quando o ingresso acaba de nascer, os papéis furados caem como confete. */
import { StyleSheet, View } from 'react-native';
import { POENTE } from '../../marca.ts';
import { useTema } from '../../tema/contexto.ts';
import { Anima } from '../movimento/Anima.tsx';
import { LARGURA_DO_CANHOTO } from './CanhotoDoRascunho.tsx';

export function FurosDoIngresso({ confete }: { readonly confete: boolean }) {
  const { cartela, reduzirMovimento } = useTema();
  const furo = [estilos.furo, { backgroundColor: cartela.fundo }];
  const papel = [estilos.furo, estilos.papel];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Anima jeito="fura" espera={200} style={[...furo, estilos.emCima]} />
      <Anima jeito="fura" espera={200} style={[...furo, estilos.embaixo]} />
      {confete && !reduzirMovimento ? <><Anima jeito="caiParaEsquerda" style={[...papel, estilos.emCima]} /><Anima jeito="caiParaDireita" style={[...papel, estilos.embaixo]} /></> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  furo: { position: 'absolute', right: LARGURA_DO_CANHOTO - 13, width: 24, height: 24, borderRadius: 12 },
  emCima: { top: -11 },
  embaixo: { bottom: -11 },
  papel: { opacity: 0, backgroundColor: POENTE.sol },
});
