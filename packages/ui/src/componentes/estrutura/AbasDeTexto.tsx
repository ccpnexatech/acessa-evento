/** Abas que dividem a mesma tela ("Chegar lá, Entrar, Agora"): texto simples, com um fundo cinza que desliza até a escolhida. Com muitas, a fileira rola. */
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { Transita } from '../movimento/Transita.tsx';
import type { OpcaoDaAba } from './AbasEmPilula.tsx';

interface Props {
  readonly rotulo: string;
  readonly opcoes: readonly OpcaoDaAba[];
  readonly escolhida: string;
  readonly aoEscolher: (valor: string) => void;
}

interface Lugar { readonly x: number; readonly width: number }

export function AbasDeTexto({ rotulo, opcoes, escolhida, aoEscolher }: Props) {
  const { cartela, modo } = useTema();
  const [lugares, setLugares] = useState<Readonly<Record<string, Lugar>>>({});
  const forte = modo === 'alto-contraste';
  const fundo = { backgroundColor: forte ? cartela.marca : cartela.trilho };
  const lugar = lugares[escolhida];
  return (
    <View accessibilityRole="tablist" accessibilityLabel={rotulo} style={estilos.fora}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.fila}>
        {lugar ? <Transita muda={['transform', 'width']} duracao={460} curva="pilula" pointerEvents="none" style={[estilos.pilula, fundo, { width: lugar.width, transform: [{ translateX: lugar.x }] }]} /> : null}
        {opcoes.map(({ valor, rotulo: nome }) => {
          const ativa = valor === escolhida;
          return (
            <Tocavel key={valor} accessibilityRole="tab" accessibilityLabel={nome} accessibilityState={{ selected: ativa }} vibracao="selecao" onPress={() => aoEscolher(valor)} style={estilos.toque}
              onLayout={({ nativeEvent: { layout: { x, width } } }) => setLugares((antes) => ({ ...antes, [valor]: { x, width } }))}>
              <View style={[estilos.aba, { paddingHorizontal: opcoes.length > 3 ? 15 : 20 }, ativa && !lugar && fundo]}>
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
  pilula: { position: 'absolute', left: 0, top: 4, height: 40, borderRadius: 20 },
});
