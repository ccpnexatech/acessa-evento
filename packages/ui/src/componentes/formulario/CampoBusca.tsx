/**
 * Campo de busca: ícone de lupa e dica curta, que não corta com fonte grande (AC2).
 */
import { StyleSheet, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { estiloDeTipo } from '../../tipos.ts';
import { ESCALA_DA_LETRA } from '../../tema/resolucao.ts';
import { Icone } from '../base/Icone.tsx';
import { aumentar } from '../base/tamanhoDaLetra.ts';

/** A busca divide a linha com a lupa e, às vezes, com o Voltar: a letra cresce até aqui. */
const DIVIDINDO_A_LINHA = 1.2;

export function CampoBusca({ rotulo, ...resto }: Omit<TextInputProps, 'style'> & { readonly rotulo: string }) {
  const { cartela, fontes, letra, modo } = useTema();
  const tipo = estiloDeTipo('corpoGrande', fontes);
  return (
    <View style={[estilos.busca, { backgroundColor: cartela.superficie }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: cartela.texto }]}>
      <Icone nome="buscar" tamanho={21} cor={cartela.texto} />
      <TextInput
        accessibilityLabel={rotulo}
        placeholder="Buscar"
        placeholderTextColor={cartela.textoSuave}
        selectionColor={cartela.marca}
        returnKeyType="search"
        style={[tipo, aumentar(tipo, Math.min(ESCALA_DA_LETRA[letra], DIVIDINDO_A_LINHA)), estilos.flex, { color: cartela.texto, minHeight: 52 }]}
        {...resto}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  busca: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, borderRadius: 26 },
});
