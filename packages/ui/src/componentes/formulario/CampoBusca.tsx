/**
 * Campo de busca: ícone de lupa e dica curta, que não corta com fonte grande (AC2).
 */
import { StyleSheet, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { estiloDeTipo } from '../../tipos.ts';
import { Icone } from '../base/Icone.tsx';

export function CampoBusca({ rotulo, ...resto }: Omit<TextInputProps, 'style'> & { readonly rotulo: string }) {
  const { cartela, fontes } = useTema();
  return (
    <View style={[estilos.busca, { backgroundColor: cartela.superficieSuave }]}>
      <Icone nome="buscar" cor={cartela.textoSuave} />
      <TextInput
        accessibilityLabel={rotulo}
        placeholder="Buscar"
        placeholderTextColor={cartela.textoSuave}
        selectionColor={cartela.marca}
        returnKeyType="search"
        style={[estiloDeTipo('corpoGrande', fontes), estilos.flex, { color: cartela.texto, minHeight: tamanho.touchLg }]}
        {...resto}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  busca: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'], paddingHorizontal: espaco['4'], borderRadius: raio.pill },
});
