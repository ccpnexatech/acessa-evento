/** O canhoto do ingresso que está nascendo: vazio até a pessoa dizer o dia, e aí a hora entra. */
import { StyleSheet, View } from 'react-native';
import type { Arte } from '../../artes/artes.ts';
import { Texto } from '../base/Texto.tsx';
import { Anima } from '../movimento/Anima.tsx';

export const LARGURA_DO_CANHOTO = 98;

interface Props {
  readonly cores: Pick<Arte, 'fundo' | 'canhoto' | 'sobreCanhoto'>;
  readonly hora: string;
  readonly dia: string;
}

export function CanhotoDoRascunho({ cores, hora, dia }: Props) {
  const cor = { color: cores.sobreCanhoto };
  return (
    <View style={[estilos.canhoto, { backgroundColor: cores.canhoto, borderColor: cores.fundo }]}>
      {dia ? (
        <Anima key={`${hora} ${dia}`} jeito="entra">
          <Texto variante="destaque" centro maxFontSizeMultiplier={1.2} style={[estilos.hora, cor]}>{hora}</Texto>
          <Texto variante="legenda" peso="500" centro maxFontSizeMultiplier={1.2} style={[estilos.dia, cor]}>{dia}</Texto>
        </Anima>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  canhoto: { position: 'absolute', right: 0, top: 0, bottom: 0, width: LARGURA_DO_CANHOTO, paddingHorizontal: 6, borderLeftWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  hora: { fontSize: 25, lineHeight: 28, letterSpacing: -0.7 },
  dia: { marginTop: 4, fontSize: 14, lineHeight: 18 },
});
