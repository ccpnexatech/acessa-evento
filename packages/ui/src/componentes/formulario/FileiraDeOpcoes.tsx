/** Opções em pílulas numa fileira que corre para o lado, de ponta a ponta. Serve para escolher uma ou várias. */
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

interface Props {
  readonly rotulo: string;
  /** Escreve o rótulo em cima da fileira; sem isto, ele vai só para o leitor de tela. */
  readonly aVista?: boolean;
  readonly opcoes: readonly { readonly valor: string; readonly rotulo: string }[];
  readonly escolhidas: readonly string[];
  readonly aoTocar: (valor: string) => void;
  /** Sobre o fundo da página a pílula é branca; dentro de uma folha, cinza. */
  readonly cinza?: boolean;
  readonly varias?: boolean;
  /** Sem fundo, só a escolhida ganha um cinza: o mês, que não é a pergunta principal. */
  readonly discreta?: boolean;
}

export function FileiraDeOpcoes({ rotulo, aVista = false, opcoes, escolhidas, aoTocar, cinza = false, varias = false, discreta = false }: Props) {
  const { cartela, modo } = useTema();
  // No alto contraste a diferença entre dois cinzas some: toda pílula volta a ser preta ou branca.
  const leve = discreta && modo !== 'alto-contraste';
  return (
    <View style={estilos.grupo}>
      {aVista ? <Texto variante="legenda" peso="500" style={estilos.rotulo}>{rotulo}</Texto> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={estilos.faixa} contentContainerStyle={estilos.fileira} accessibilityLabel={rotulo} {...(varias ? {} : { accessibilityRole: 'radiogroup' as const })}>
        {opcoes.map(({ valor, rotulo: nome }) => {
          const ligada = escolhidas.includes(valor);
          const fundo = leve ? (ligada ? cartela.borda : 'transparent') : ligada ? cartela.marca : cinza ? cartela.marcaSuave : cartela.superficie;
          return (
            <Tocavel key={valor} accessibilityRole={varias ? 'togglebutton' : 'radio'} accessibilityLabel={nome} accessibilityState={{ checked: ligada }} vibracao="selecao" onPress={() => aoTocar(valor)}
              style={[estilos.opcao, { backgroundColor: fundo }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: cartela.texto }]}>
              <Texto variante="rotulo" tom={leve ? (ligada ? 'texto' : 'suave') : ligada ? 'sobreMarca' : 'texto'}>{nome}</Texto>
            </Tocavel>
          );
        })}
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: { gap: 8 },
  rotulo: { paddingHorizontal: 6 },
  faixa: { marginHorizontal: -20 },
  fileira: { gap: 6, paddingHorizontal: 20 },
  opcao: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 18, borderRadius: 24 },
});
