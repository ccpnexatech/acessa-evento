/** Um ingresso com código, balançando de leve no amarelo. */
import { Image, StyleSheet } from 'react-native';
import { Cena } from './Cena.tsx';
import { INGRESSO } from './imagens.ts';
import { Vaivem } from './Vaivem.tsx';

export function CenaDoIngresso({ altura }: { readonly altura: number }) {
  return (
    <Cena altura={altura} fundo="#ffcf4d" some={230}>
      <Vaivem jeito="balanca" de={-7} ate={-4} tempo={5000} style={estilos.lugar}><Image source={INGRESSO} style={estilos.ingresso} /></Vaivem>
    </Cena>
  );
}

const estilos = StyleSheet.create({
  lugar: { position: 'absolute', left: 45, top: 112 },
  ingresso: { width: 300, height: 410 },
});
