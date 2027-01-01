/**
 * Campo de busca: ícone de lupa e dica curta, que não corta com fonte grande (AC2).
 */
import { StyleSheet, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { estiloDeTipo } from '../../tipos.ts';
import { Icone } from '../base/Icone.tsx';

export function CampoBusca({ rotulo, ...resto }: Omit<TextInputProps, 'style'> & { readonly rotulo: string }) {
  const { cartela, fontes, modo } = useTema();
  return (
    <View style={[estilos.busca, { backgroundColor: cartela.superficie }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: cartela.texto }]}>
      <Icone nome="buscar" tamanho={21} cor={cartela.texto} />
      <TextInput
        accessibilityLabel={rotulo}
        placeholder="Buscar"
        placeholderTextColor={cartela.textoSuave}
        selectionColor={cartela.marca}
        returnKeyType="search"
        style={[estiloDeTipo('corpoGrande', fontes), estilos.flex, { color: cartela.texto, minHeight: 52 }]}
        {...resto}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  busca: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, borderRadius: 26 },
});
