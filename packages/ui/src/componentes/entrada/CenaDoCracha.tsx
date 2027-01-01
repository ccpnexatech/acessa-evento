/** O crachá pendurado, para a hora de dizer o nome. */
import { Image, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Cena } from './Cena.tsx';
import { CRACHA } from './imagens.ts';
import { Vaivem } from './Vaivem.tsx';

export const CenaDoCracha = () => (
  <Cena altura={322} fundo="#5b3a86">
    <Svg width={390} height={130} style={estilos.fita}><Path d="M156 -35L189 112M234 -35L201 112" stroke="#ffcf4d" strokeWidth={13} /></Svg>
    <Vaivem jeito="balanca" de={-2.5} ate={2.5} tempo={3200} style={estilos.lugar}><Image source={CRACHA} style={estilos.cracha} /></Vaivem>
  </Cena>
);

const estilos = StyleSheet.create({
  fita: { position: 'absolute', left: 0, top: 0 },
  lugar: { position: 'absolute', left: 79, top: 100, transformOrigin: ['50%', -104, 0] },
  cracha: { width: 232, height: 187 },
});
