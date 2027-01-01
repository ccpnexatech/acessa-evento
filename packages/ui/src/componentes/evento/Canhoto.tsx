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
  const recorte = { width: 22, height: 22, borderRadius: 11, left: -11, backgroundColor: cartela.fundo };
  return (
    <View className="w-[28%] items-center justify-center gap-1 px-1" style={{ backgroundColor: arte.canhoto }}>
      <View className="absolute border-l-2 border-dashed" style={{ left: -1, top: 14, bottom: 14, borderColor: arte.sobreCanhoto, opacity: 0.45 }} />
      <Texto variante="tituloGrande" centro maxFontSizeMultiplier={LETRA_MAXIMA} style={{ color: arte.sobreCanhoto, fontSize: 26, lineHeight: 29, letterSpacing: -0.8 }}>{grande}</Texto>
      <Texto variante="legenda" peso="500" centro maxFontSizeMultiplier={LETRA_MAXIMA} style={{ color: arte.sobreCanhoto, fontSize: 14, lineHeight: 18 }}>{pequeno}</Texto>
      {recortado ? <><View className="absolute" style={{ ...recorte, top: -11 }} /><View className="absolute" style={{ ...recorte, bottom: -11 }} /></> : null}
    </View>
  );
}
