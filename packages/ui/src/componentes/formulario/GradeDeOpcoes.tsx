/** Escolha única em pílulas do mesmo tamanho, duas por linha: o tipo do evento, o que aconteceu. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

interface Props {
  readonly rotulo: string;
  readonly opcoes: readonly { readonly valor: string; readonly rotulo: string }[];
  readonly escolhida: string | null;
  readonly aoEscolher: (valor: string) => void;
  /** Dentro de uma folha branca, a pílula é cinza. */
  readonly cinza?: boolean;
}

export function GradeDeOpcoes({ rotulo, opcoes, escolhida, aoEscolher, cinza = false }: Props) {
  const { cartela, modo } = useTema();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={rotulo} style={estilos.grade}>
      {opcoes.map(({ valor, rotulo: nome }) => {
        const ligada = valor === escolhida;
        return (
          <View key={valor} style={estilos.metade}>
            <Tocavel accessibilityRole="radio" accessibilityLabel={nome} accessibilityState={{ checked: ligada }} vibracao="selecao" onPress={() => aoEscolher(valor)}
              style={[estilos.opcao, { backgroundColor: ligada ? cartela.marca : cinza ? cartela.marcaSuave : cartela.superficie }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: cartela.texto }]}>
              <Texto variante="rotulo" centro tom={ligada ? 'sobreMarca' : 'texto'}>{nome}</Texto>
            </Tocavel>
          </View>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metade: { flexBasis: '46%', flexGrow: 1 },
  opcao: { minHeight: 54, justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 27 },
});
