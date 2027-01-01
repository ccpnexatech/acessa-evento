/** O que a equipe confere, em pares: "Meia, ver a carteira". A dica embaixo diz para onde levar a pessoa. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';

export interface LinhaDoVeredito {
  readonly rotulo: string;
  readonly valor: string;
  readonly dica?: string;
}

export function LinhasDoVeredito({ linhas }: { readonly linhas: readonly LinhaDoVeredito[] }) {
  const { cartela } = useTema();
  if (!linhas.length) return null;
  return (
    <View style={[estilos.bloco, { backgroundColor: cartela.superficie }]}>
      {linhas.map(({ rotulo, valor, dica }, indice) => (
        <View key={`${rotulo}-${valor}`} accessible style={[estilos.linha, indice ? { borderTopWidth: 1, borderTopColor: cartela.borda } : null]}>
          <View style={estilos.par}><Texto tom="suave">{rotulo}</Texto><Texto peso="600" style={estilos.valor}>{valor}</Texto></View>
          {dica ? <Texto variante="legenda" tom="suave">{dica}</Texto> : null}
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  bloco: { width: '100%', borderRadius: 26, overflow: 'hidden' },
  linha: { gap: 4, paddingHorizontal: 20, paddingVertical: 18 },
  par: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  valor: { flexShrink: 1, textAlign: 'right' },
});
