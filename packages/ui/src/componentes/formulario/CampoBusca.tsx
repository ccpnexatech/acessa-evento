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
  const { cartela: c, fontes } = useTema();
  return (
    <View style={[estilos.busca, { backgroundColor: c.superficieSuave }]}>
      <Icone nome="buscar" cor={c.textoSuave} />
      <TextInput
        accessibilityLabel={rotulo}
        placeholder="Buscar"
        placeholderTextColor={c.textoSuave}
        selectionColor={c.marca}
        returnKeyType="search"
        style={[estiloDeTipo('corpoGrande', fontes), estilos.flex, { color: c.texto, minHeight: tamanho.touchLg }]}
        {...resto}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  busca: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'], paddingHorizontal: espaco['4'], borderRadius: raio.pill },
});
