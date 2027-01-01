/** Três "Aa" que crescem: a pessoa escolhe pelo que vê, e o nome do tamanho vai para o leitor de tela. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import type { TamanhoDaLetra } from '../../tema/resolucao.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

const LETRAS: readonly { valor: TamanhoDaLetra; rotulo: string; tamanho: number }[] = [
  { valor: 'normal', rotulo: 'Normal', tamanho: 18 }, { valor: 'grande', rotulo: 'Grande', tamanho: 24 }, { valor: 'muitoGrande', rotulo: 'Muito grande', tamanho: 31 },
];

export function EscolhaDaLetra() {
  const { cartela, letra, modo, definirLetra } = useTema();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Tamanho da letra" style={estilos.fileira}>
      {LETRAS.map(({ valor, rotulo, tamanho }) => (
        <View key={valor} style={estilos.opcao}>
          <Tocavel accessibilityRole="radio" accessibilityLabel={rotulo} accessibilityState={{ checked: letra === valor }} vibracao="selecao" onPress={() => definirLetra(valor)}>
            <View style={[estilos.caixa, { backgroundColor: letra === valor ? cartela.marca : cartela.superficie }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: cartela.texto }]}>
              <Texto peso="600" tom={letra === valor ? 'sobreMarca' : 'texto'} style={{ fontSize: tamanho, lineHeight: tamanho * 1.25 }}>Aa</Texto>
            </View>
          </Tocavel>
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  fileira: { flexDirection: 'row', gap: 8 },
  opcao: { flex: 1 },
  caixa: { minHeight: 72, alignItems: 'center', justifyContent: 'center', borderRadius: 24 },
});
