/** O que mudou num evento que já tem gente inscrita: como estava, riscado, e como fica. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';

export interface Troca { readonly nome: string; readonly antes: string; readonly depois: string }

export function ListaDoAntesEDepois({ trocas }: { readonly trocas: readonly Troca[] }) {
  const { cartela } = useTema();
  return (
    <View style={[estilos.lista, { backgroundColor: cartela.superficieSuave }]}>
      {trocas.map(({ nome, antes, depois }) => (
        <View key={nome} accessible accessibilityLabel={`${nome}: era ${antes}, agora é ${depois}`} style={estilos.troca}>
          <Texto variante="legenda" tom="suave">{nome}</Texto>
          <Texto variante="corpoGrande"><Texto variante="corpoGrande" tom="suave" style={estilos.riscado}>{antes}</Texto>{' '}<Texto variante="subtitulo">{depois}</Texto></Texto>
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  lista: { paddingVertical: 6, paddingHorizontal: 18, borderRadius: 24 },
  troca: { paddingVertical: 12 },
  riscado: { textDecorationLine: 'line-through' },
});
