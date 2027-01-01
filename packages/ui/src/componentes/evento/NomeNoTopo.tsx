/** O nome do evento, pequeno e entre os botões do topo: aparece quando a arte já rolou para fora. */
import { StyleSheet, View } from 'react-native';
import { Texto } from '../base/Texto.tsx';
import { useMargensSeguras } from '../estrutura/MargensSeguras.tsx';

export function NomeNoTopo({ nome }: { readonly nome: string }) {
  const margens = useMargensSeguras();
  return <View pointerEvents="none" style={[estilos.nome, { top: margens.top + 4 }]}><Texto variante="subtitulo" centro numberOfLines={2}>{nome}</Texto></View>;
}

const estilos = StyleSheet.create({ nome: { position: 'absolute', left: 132, right: 132, minHeight: 48, justifyContent: 'center' } });
