/** A parte que se destaca: hora ou dia em cima, o complemento embaixo, e o picote na borda. */
import { View } from 'react-native';
import type { Arte } from '../../artes/artes.ts';
import { useTema } from '../../tema/contexto.ts';
import { LETRA_MAXIMA } from './NomeNaArte.tsx';
import { Texto } from '../base/Texto.tsx';

interface Props {
  readonly arte: Arte;
  readonly grande: string;
  readonly pequeno: string;
  readonly recortado: boolean;
}

export function Canhoto({ arte, grande, pequeno, recortado }: Props) {
  const { cartela } = useTema();
  const recorte = { width: 20, height: 20, borderRadius: 10, left: -10, backgroundColor: cartela.fundo };
  return (
    <View className="w-[28%] items-center justify-center border-l-2 border-dashed px-1" style={{ backgroundColor: arte.canhoto, borderColor: arte.sobreCanhoto }}>
      <Texto variante="tituloGrande" centro maxFontSizeMultiplier={LETRA_MAXIMA} style={{ color: arte.sobreCanhoto }}>{grande}</Texto>
      <Texto variante="legenda" peso="600" centro maxFontSizeMultiplier={LETRA_MAXIMA} style={{ color: arte.sobreCanhoto }}>{pequeno}</Texto>
      {recortado ? <><View className="absolute" style={{ ...recorte, top: -10 }} /><View className="absolute" style={{ ...recorte, bottom: -10 }} /></> : null}
    </View>
  );
}
