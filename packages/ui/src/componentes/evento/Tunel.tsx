/** Os cartões que giram atrás do ingresso na chegada: sete folhas quase transparentes, cada uma maior e mais virada. É só desenho. */
import { StyleSheet } from 'react-native';
import type { ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTema } from '../../tema/contexto.ts';
import { CURVAS } from '../movimento/curvas.ts';
import { uma } from '../movimento/quadros.ts';
import { Transita } from '../movimento/Transita.tsx';

const FOLHAS = Array.from({ length: 7 }, (_, indice) => {
  const fim = { transform: [{ rotate: `${-69 + indice * 9}deg` }, { scale: 2.78 - indice * 0.27 }] };
  return { fim, movimento: { ...uma({ from: { transform: [{ rotate: '60deg' }, { scale: 0.1 }] }, to: fim }, 1500, CURVAS.anel), animationDelay: `${330 - indice * 55}ms` } };
});

interface Props {
  readonly claro: boolean;
  /** O ingresso virou para mostrar o código: o fundo se apaga um pouco. */
  readonly apagado?: boolean;
}

export function Tunel({ claro, apagado = false }: Props) {
  const { reduzirMovimento } = useTema();
  const cor = { backgroundColor: claro ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.055)' };
  return (
    <Transita muda={['opacity']} duracao={500} curva="desce" pointerEvents="none" style={[StyleSheet.absoluteFill, estilos.centro, { opacity: apagado ? 0.35 : 1 }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {FOLHAS.map(({ fim, movimento }) => <Animated.View key={fim.transform[0]?.rotate} style={[estilos.folha, cor, fim, reduzirMovimento ? null : (movimento as ViewStyle)]} />)}
    </Transita>
  );
}

const estilos = StyleSheet.create({
  centro: { alignItems: 'center', overflow: 'hidden' },
  folha: { position: 'absolute', top: 106, width: 284, height: 418, borderRadius: 30 },
});
