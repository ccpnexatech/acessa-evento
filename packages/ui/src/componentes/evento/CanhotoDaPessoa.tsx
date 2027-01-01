/** O canhoto do cartão de memória: de quem é o ingresso e quando foi. */
import { StyleSheet, View } from 'react-native';
import { Texto } from '../base/Texto.tsx';

export function CanhotoDaPessoa({ pessoa, quando }: { readonly pessoa: string; readonly quando: string }) {
  return <View style={estilos.canhoto}><Texto variante="titulo">{pessoa}</Texto><Texto variante="legenda" tom="suave">{quando}</Texto></View>;
}

const estilos = StyleSheet.create({ canhoto: { minHeight: 88, justifyContent: 'center', gap: 2, paddingHorizontal: 22 } });
