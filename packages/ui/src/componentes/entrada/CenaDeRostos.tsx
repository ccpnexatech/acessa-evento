/** Uma parede de rostos desenhados: gente de todo jeito. Nenhum é de uma pessoa real. */
import { Image, StyleSheet } from 'react-native';
import { Cena } from './Cena.tsx';
import { ROSTOS } from './imagens.ts';
import { Vaivem } from './Vaivem.tsx';

const ORDEM = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 2, 5, 1, 7, 3, 0, 11, 4, 9, 6, 8, 10];

export function CenaDeRostos({ altura }: { readonly altura: number }) {
  return (
    <Cena altura={altura} fundo="#ffe7c2" some={260}>
      <Vaivem jeito="corre" de={0} ate={-90} tempo={16_000} style={estilos.parede}>
        {ORDEM.map((rosto, lugar) => <Image key={`${rosto}-${lugar}`} source={ROSTOS[rosto]} style={estilos.rosto} />)}
      </Vaivem>
    </Cena>
  );
}

const estilos = StyleSheet.create({
  parede: { position: 'absolute', left: -66, top: -46, width: 536, flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 12 },
  rosto: { width: 124, height: 124, borderRadius: 62 },
});
