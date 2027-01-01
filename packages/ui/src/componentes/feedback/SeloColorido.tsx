/** Um nome numa pílula de cor cheia (a sala da atividade): a mesma sala tem sempre a mesma cor, e o nome está sempre escrito. */
import { StyleSheet, View } from 'react-native';
import { Texto } from '../base/Texto.tsx';
import { corCheia } from '../pessoas/coresCheias.ts';

export function SeloColorido({ rotulo }: { readonly rotulo: string }) {
  return (
    <View style={[estilos.selo, { backgroundColor: corCheia(rotulo) }]}>
      <Texto variante="legenda" peso="600" style={{ color: '#ffffff' }}>{rotulo}</Texto>
    </View>
  );
}

const estilos = StyleSheet.create({ selo: { minHeight: 32, flexShrink: 1, alignSelf: 'flex-start', justifyContent: 'center', paddingHorizontal: 13, paddingVertical: 4, borderRadius: 16 } });
