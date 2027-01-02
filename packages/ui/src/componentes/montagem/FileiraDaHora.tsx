/** O que começa na mesma hora, lado a lado, com o botão de colocar mais uma ali. Corre para o lado de ponta a ponta. */
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

interface Props {
  readonly hora: string;
  /** "2 ao mesmo tempo". */
  readonly juntas?: string;
  readonly aoColocarOutra: () => void;
  readonly children: ReactNode;
}

export function FileiraDaHora({ hora, juntas, aoColocarOutra, children }: Props) {
  const { cartela } = useTema();
  return (
    <View style={estilos.bloco}>
      <View style={estilos.topo}>
        <Texto variante="tituloMedio" peso="700" accessibilityRole="header">{hora}</Texto>
        {juntas ? <Texto variante="legenda" tom="suave">{juntas}</Texto> : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={estilos.faixa} contentContainerStyle={estilos.fileira}>
        {children}
        <Tocavel accessibilityRole="button" accessibilityLabel={`Colocar outra às ${hora}`} onPress={aoColocarOutra} style={[estilos.mais, { backgroundColor: cartela.borda }]}><Icone nome="mais" tamanho={22} traco={2.2} /></Tocavel>
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  bloco: { gap: 12 },
  topo: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 4 },
  faixa: { marginHorizontal: -20 },
  fileira: { gap: 10, paddingHorizontal: 20, paddingBottom: 4, alignItems: 'stretch' },
  mais: { width: 56, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});
