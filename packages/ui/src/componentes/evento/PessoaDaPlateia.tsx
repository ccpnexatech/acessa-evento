/** Uma pessoa da plateia vista de costas. Lugar vazio é quase da cor do fundo; quem chegou ganha um dos três tons do evento, e a cor muda devagar. */
import { StyleSheet, View } from 'react-native';
import type { Arte } from '../../artes/artes.ts';
import { Transita } from '../movimento/Transita.tsx';

interface Props {
  readonly escala: number;
  readonly cores: Pick<Arte, 'fundo' | 'canhoto'>;
  /** De 0 a 3, para a fila parecer gente e não padrão; nulo é lugar vazio. */
  readonly tom: number | null;
}

/** Quanto de branco entra por cima da cor em cada tom. */
const CLARO = [0, 1, 0, 0.45] as const;
const CLARO_DO_VAZIO = 0.13;

export function PessoaDaPlateia({ escala, cores, tom }: Props) {
  const vazio = tom === null;
  const claro = vazio ? CLARO_DO_VAZIO : CLARO[tom] ?? 0;
  const borda = { borderColor: cores.fundo, backgroundColor: cores.fundo };
  const pintura = (
    <>
      <Transita muda={['backgroundColor']} duracao={420} curva="sobe" style={[StyleSheet.absoluteFill, { backgroundColor: vazio ? cores.fundo : cores.canhoto }]} />
      <Transita muda={['opacity']} duracao={420} curva="sobe" style={[StyleSheet.absoluteFill, { backgroundColor: '#ffffff', opacity: claro }]} />
    </>
  );
  return (
    <View style={[estilos.pessoa, { width: 48 * escala, height: 84 * escala }]}>
      <View style={[estilos.cabeca, borda, { width: 28 * escala, height: 28 * escala, left: 10 * escala }]}>{pintura}</View>
      <View style={[estilos.corpo, borda, { width: 48 * escala, height: 59 * escala, top: 25 * escala, borderTopLeftRadius: 24 * escala, borderTopRightRadius: 24 * escala }]}>{pintura}</View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pessoa: { marginLeft: -3, marginTop: -3 },
  cabeca: { position: 'absolute', top: 0, zIndex: 1, borderRadius: 40, borderWidth: 3, overflow: 'hidden' },
  corpo: { position: 'absolute', left: 0, borderWidth: 3, overflow: 'hidden' },
});
