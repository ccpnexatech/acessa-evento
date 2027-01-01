/** Abas que dividem a mesma tela ("Chegar lá, Entrar, Agora"): texto simples, com um fundo cinza atrás da escolhida. Com muitas, a fileira rola. */
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import type { OpcaoDaAba } from './AbasEmPilula.tsx';

interface Props {
  readonly rotulo: string;
  readonly opcoes: readonly OpcaoDaAba[];
  readonly escolhida: string;
  readonly aoEscolher: (valor: string) => void;
}

export function AbasDeTexto({ rotulo, opcoes, escolhida, aoEscolher }: Props) {
  const { cartela, modo } = useTema();
  const forte = modo === 'alto-contraste';
  return (
    <View accessibilityRole="tablist" accessibilityLabel={rotulo} style={estilos.fora}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.fila}>
        {opcoes.map(({ valor, rotulo: nome }) => {
          const ativa = valor === escolhida;
          return (
            <Tocavel key={valor} accessibilityRole="tab" accessibilityLabel={nome} accessibilityState={{ selected: ativa }} vibracao="selecao" onPress={() => aoEscolher(valor)} style={estilos.toque}>
              <View style={[estilos.aba, { paddingHorizontal: opcoes.length > 3 ? 15 : 20 }, ativa && { backgroundColor: forte ? cartela.marca : cartela.trilho }]}>
                <Texto variante="rotulo" tom={ativa ? (forte ? 'sobreMarca' : 'texto') : 'suave'}>{nome}</Texto>
              </View>
            </Tocavel>
          );
        })}
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  fora: { marginHorizontal: -24, marginTop: -6, marginBottom: -4 },
  fila: { paddingHorizontal: 24 },
  toque: { minHeight: 48, justifyContent: 'center' },
  aba: { height: 40, justifyContent: 'center', borderRadius: 20 },
});
