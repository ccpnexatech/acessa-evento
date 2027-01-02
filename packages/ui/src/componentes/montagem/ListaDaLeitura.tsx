/** O que o app achou num texto colado, para conferir antes de colocar. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';

interface Props { readonly itens: readonly { readonly hora: string; readonly titulo: string; readonly detalhe: string }[] }

export function ListaDaLeitura({ itens }: Props) {
  const { cartela } = useTema();
  return (
    <View style={[estilos.lista, { backgroundColor: cartela.superficieSuave }]}>
      {itens.map(({ hora, titulo, detalhe }, posicao) => (
        <View key={`${posicao} ${titulo}`} accessible accessibilityLabel={`${hora}, ${titulo}, ${detalhe}`} style={[estilos.item, posicao > 0 && { borderTopWidth: 1, borderColor: cartela.borda }]}>
          <Texto variante="subtitulo" style={estilos.hora}>{hora}</Texto>
          <View style={estilos.meio}><Texto variante="corpoForte">{titulo}</Texto><Texto variante="legenda" tom="suave">{detalhe}</Texto></View>
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  lista: { borderRadius: 24, overflow: 'hidden' },
  item: { paddingVertical: 13, paddingHorizontal: 18, flexDirection: 'row', gap: 14 },
  hora: { minWidth: 52 },
  meio: { flex: 1, gap: 2 },
});
