/** Liga e desliga um ajuste (role switch): a frase à esquerda, a chave à direita. A linha inteira é o alvo do toque. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { Transita } from '../movimento/Transita.tsx';

interface Props {
  readonly rotulo: string;
  readonly dica?: string;
  readonly ligado: boolean;
  readonly onMudar: (ligado: boolean) => void;
}

export function Interruptor({ rotulo, dica, ligado, onMudar }: Props) {
  const { cartela, modo } = useTema();
  const forte = modo === 'alto-contraste';
  return (
    <Tocavel firme accessibilityRole="switch" accessibilityState={{ checked: ligado }} accessibilityLabel={rotulo} {...(dica ? { accessibilityHint: dica } : {})} vibracao="selecao" onPress={() => onMudar(!ligado)} style={estilos.linha}>
      <View style={estilos.texto}>
        <Texto variante="corpoForte">{rotulo}</Texto>
        {dica ? <Texto variante="legenda" tom="suave">{dica}</Texto> : null}
      </View>
      <View style={[estilos.trilho, { backgroundColor: ligado ? cartela.marca : forte ? cartela.superficie : cartela.desligado }, forte && { borderWidth: 2, borderColor: cartela.texto }]}>
        <Transita muda={['transform']} duracao={300} curva="bola" style={[estilos.botao, { backgroundColor: ligado ? cartela.sobreMarca : forte ? cartela.texto : cartela.superficie, transform: [{ translateX: ligado ? 22 : 0 }] }]} />
      </View>
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 10, paddingLeft: 20, paddingRight: 18 },
  texto: { flex: 1, gap: 2 },
  trilho: { width: 54, height: 32, borderRadius: 16, padding: 3, justifyContent: 'center' },
  botao: { alignSelf: 'flex-start', width: 26, height: 26, borderRadius: 13 },
});
