/** A ficha de cima da demonstração: os campos se preenchem um por um. Tocar num campo volta até ele. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { alturaDoCampo } from './modelo.ts';
import type { Guia } from './modelo.ts';

/** Quanto menos campos, maior o exemplo. */
const LETRA_MAIOR = [24, 34] as const;
const LETRA: Readonly<Record<number, readonly [number, number]>> = { 4: [18, 24], 3: [21, 30] };

export function FichaDosCampos({ guia, passo, aoIr }: { readonly guia: Guia; readonly passo: number; readonly aoIr: (passo: number) => void }) {
  const { cartela } = useTema();
  const altura = alturaDoCampo(guia.campos.length);
  const [fontSize, lineHeight] = LETRA[guia.campos.length] ?? LETRA_MAIOR;
  return (
    <View style={estilos.ficha}>
      <Texto variante="legenda" style={estilos.titulo}>{guia.emCima ?? 'Você escreve'}</Texto>
      {guia.campos.map((campo, indice) => {
        const agora = passo < guia.campos.length * 2 && Math.floor(passo / 2) === indice;
        return (
          <Tocavel key={campo.nome} firme accessibilityRole="button" accessibilityLabel={`${campo.nome}: ${campo.exemplo}. ${campo.legenda}`} onPress={() => aoIr(indice * 2)}
            style={[estilos.campo, { height: altura, minHeight: altura, borderColor: cartela.borda, backgroundColor: agora ? '#fff0ea' : '#ffffff' }]}>
            <Texto variante="legenda" style={{ fontSize: 14, lineHeight: 18, color: agora ? '#8f2c0c' : '#55555c' }}>{campo.nome}</Texto>
            <View style={{ height: lineHeight }}>{passo >= indice * 2 ? <Anima jeito="digita" style={estilos.janela}><Texto variante="titulo" style={[estilos.exemplo, { fontSize, lineHeight }]}>{campo.exemplo}</Texto></Anima> : null}</View>
          </Tocavel>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  ficha: { borderRadius: 32, backgroundColor: '#ffffff', overflow: 'hidden' },
  titulo: { height: 46, paddingTop: 16, paddingHorizontal: 20, color: '#55555c' },
  campo: { borderTopWidth: 1, paddingLeft: 20, paddingRight: 64, justifyContent: 'center' },
  janela: { maxWidth: 260, overflow: 'hidden' },
  exemplo: { width: 260, color: '#111113' },
});
