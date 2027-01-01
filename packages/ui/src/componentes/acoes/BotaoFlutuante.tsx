/** Ação em pílula que flutua no fim da página, do tamanho do texto ("Quero ir, R$ 40"). */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export function BotaoFlutuante({ rotulo, onPress }: { readonly rotulo: string; readonly onPress: () => void }) {
  const { cartela } = useTema();
  return (
    <View style={estilos.linha}>
      <Tocavel accessibilityRole="button" accessibilityLabel={rotulo} vibracao="leve" onPress={onPress} style={[estilos.botao, { backgroundColor: cartela.marca }]}>
        <Texto variante="subtitulo" tom="sobreMarca" centro>{rotulo}</Texto>
      </Tocavel>
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { alignItems: 'center' },
  botao: { minHeight: 58, paddingHorizontal: 32, paddingVertical: 12, borderRadius: 29, justifyContent: 'center', boxShadow: '0 10px 26px rgba(20, 20, 30, 0.22)' },
});
