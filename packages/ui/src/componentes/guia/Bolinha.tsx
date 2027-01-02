/** A bolinha laranja que leva a resposta do campo para o lugar dela e, no fim, vira o rosto do sorriso da marca. */
import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { POENTE } from '../../marca.ts';
import { Anima } from '../movimento/Anima.tsx';
import { SORRISO } from '../marca/sorriso.ts';
import { Transita } from '../movimento/Transita.tsx';

export function Bolinha({ x, y, passo, fim }: { readonly x: number; readonly y: number; readonly passo: number; readonly fim: boolean }) {
  return (
    <>
      <Transita muda={['opacity', 'transform']} duracao={520} curva="brota" style={[estilos.sorriso, { opacity: fim ? 1 : 0, transform: [{ translateY: fim ? 0 : 20 }, { scale: fim ? 1 : 0.8 }] }]}>
        <Svg width={78} height={66} viewBox="0 0 896 760"><Path fill={POENTE.claro} d={SORRISO} /></Svg>
      </Transita>
      <Transita muda={['transform']} duracao={620} curva="bolinha" style={[estilos.lugar, { transform: [{ translateX: x }, { translateY: y }] }]}>
        <Anima key={passo} jeito="pula" style={estilos.bolinha} />
      </Transita>
    </>
  );
}

const estilos = StyleSheet.create({
  sorriso: { position: 'absolute', left: 292, top: 312 },
  lugar: { position: 'absolute', left: 0, top: 0, width: 30, height: 30 },
  bolinha: { width: 30, height: 30, borderRadius: 15, backgroundColor: POENTE.sol },
});
