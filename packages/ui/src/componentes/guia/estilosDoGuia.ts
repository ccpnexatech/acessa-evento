/** Medidas da demonstração em tela cheia, do quadro (390 por 844). */
import { StyleSheet } from 'react-native';
import { ALTURA_DO_PALCO, TOPO } from './modelo.ts';

export const estilos = StyleSheet.create({
  topo: { minHeight: 48, paddingLeft: 24, paddingRight: 20, flexDirection: 'row', alignItems: 'center', gap: 12 },
  palco: { width: 390, height: ALTURA_DO_PALCO },
  parte: { position: 'absolute', left: 20, right: 20 },
  legenda: { position: 'absolute', left: 24, top: TOPO.legenda, width: 262, height: 70, justifyContent: 'center' },
  acoes: { marginTop: 'auto', paddingHorizontal: 20 },
  outro: { justifyContent: 'center' },
});
