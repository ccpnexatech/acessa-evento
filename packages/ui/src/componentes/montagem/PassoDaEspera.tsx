/** Um passo de algo em andamento: feito leva o certo num círculo preto; o outro, um relógio. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';

export interface Passo { readonly feito: boolean; readonly titulo: string; readonly texto: string }

export function PassoDaEspera({ feito, titulo, texto }: Passo) {
  const { cartela } = useTema();
  return (
    <View accessible accessibilityLabel={`${titulo}. ${texto}. ${feito ? 'Feito' : 'Em andamento'}`} style={estilos.passo}>
      <View style={[estilos.circulo, { backgroundColor: feito ? cartela.marca : cartela.marcaSuave }]}><Icone nome={feito ? 'certo' : 'hora'} tamanho={21} traco={feito ? 2.4 : 1.8} cor={feito ? cartela.sobreMarca : cartela.texto} /></View>
      <View style={estilos.meio}><Texto variante="corpoForte">{titulo}</Texto><Texto variante="legenda" tom="suave">{texto}</Texto></View>
    </View>
  );
}

const estilos = StyleSheet.create({
  passo: { minHeight: 68, paddingVertical: 11, paddingLeft: 14, paddingRight: 18, flexDirection: 'row', alignItems: 'center', gap: 13 },
  circulo: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  meio: { flex: 1, gap: 2 },
});
