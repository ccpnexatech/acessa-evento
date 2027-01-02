/** A sala que enche: cada número do código senta uma pessoa. */
import { Image, StyleSheet, View } from 'react-native';
import { Cena } from './Cena.tsx';
import { ROSTOS } from './imagens.ts';
import { Anima } from '../movimento/Anima.tsx';

const QUEM_SENTA = [0, 1, 3, 5, 7, 9];

export const CenaDaSala = ({ cheios }: { readonly cheios: number }) => (
  <Cena altura={440} fundo="#146b6b">
    <View style={estilos.sala}>
      {QUEM_SENTA.map((rosto, lugar) => (
        <View key={rosto} style={estilos.lugar}>{lugar < cheios ? <Anima jeito="brota"><Image source={ROSTOS[rosto]} style={estilos.rosto} /></Anima> : null}</View>
      ))}
    </View>
  </Cena>
);

const estilos = StyleSheet.create({
  sala: { position: 'absolute', left: 67, top: 165, width: 256, flexDirection: 'row', flexWrap: 'wrap', gap: 8, rowGap: 18 },
  lugar: { width: 79, height: 79, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.16)' },
  rosto: { width: 79, height: 79, borderRadius: 40 },
});
