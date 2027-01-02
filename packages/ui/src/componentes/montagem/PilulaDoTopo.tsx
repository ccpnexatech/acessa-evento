/** Um texto curto no canto do alto da tela: a situação ("Só você vê") ou, com toque, um caminho ("3 salas"). */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export function PilulaDoTopo({ texto, onPress }: { readonly texto: string; readonly onPress?: () => void }) {
  const { cartela } = useTema();
  const fundo = { backgroundColor: cartela.superficie };
  if (!onPress) return <View style={[estilos.pilula, fundo]}><Texto variante="legenda" peso="500">{texto}</Texto></View>;
  return <Tocavel accessibilityRole="button" accessibilityLabel={texto} onPress={onPress} style={[estilos.pilula, estilos.botao, fundo]}><Texto variante="rotulo">{texto}</Texto></Tocavel>;
}

const estilos = StyleSheet.create({
  pilula: { minHeight: 40, paddingHorizontal: 18, justifyContent: 'center', borderRadius: 20 },
  botao: { minHeight: 48, paddingHorizontal: 20, borderRadius: 24 },
});
