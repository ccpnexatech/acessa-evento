/** Um lugar tracejado que convida a colocar a primeira coisa: o texto diz o que é, e o bloco inteiro é o botão. */
import { StyleSheet } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export function LugarVazio({ texto, onPress, fino = false }: { readonly texto: string; readonly onPress: () => void; readonly fino?: boolean }) {
  const { cartela } = useTema();
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={texto} onPress={onPress} style={[fino ? estilos.fino : estilos.bloco, { borderColor: cartela.bordaControle }]}>
      <Texto variante={fino ? 'rotulo' : 'corpoGrande'} tom="suave" centro={!fino}>{texto}</Texto>
      {fino ? <Icone nome="mais" tamanho={20} traco={2.2} cor={cartela.textoSuave} /> : null}
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  bloco: { minHeight: 120, padding: 20, borderWidth: 2, borderStyle: 'dashed', borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  fino: { minHeight: 50, paddingLeft: 20, paddingRight: 16, borderWidth: 2, borderStyle: 'dashed', borderRadius: 25, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
