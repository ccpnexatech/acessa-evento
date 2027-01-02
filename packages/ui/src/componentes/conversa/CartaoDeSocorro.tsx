/** "Precisa de ajuda agora?": chamar alguém da equipe ou mandar mensagem, no alto da Ajuda nos dias do evento. */
import { Image, StyleSheet, View } from 'react-native';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { ROSTOS } from '../entrada/imagens.ts';
import { SOCORRO } from './cores.ts';
import { Toldo } from './Toldo.tsx';

interface Props { readonly titulo: string; readonly chamar: string; readonly aoChamar: () => void; readonly escrever: string; readonly aoEscrever: () => void }

export function CartaoDeSocorro({ titulo, chamar, aoChamar, escrever, aoEscrever }: Props) {
  return (
    <View style={estilos.cartao}>
      <Toldo listras={9} altura={48} />
      <View style={estilos.dentro}>
        <View style={estilos.alto}>
          <View style={estilos.titulo}><Texto accessibilityRole="header" variante="destaque" teto={1.3} style={{ color: SOCORRO.texto }}>{titulo}</Texto></View>
          <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={estilos.rostos}>
            {[7, 0, 3].map((rosto, lugar) => <Image key={rosto} source={ROSTOS[rosto]} style={[estilos.rosto, lugar > 0 && estilos.porCima]} />)}
          </View>
        </View>
        <Tocavel accessibilityRole="button" accessibilityLabel={chamar} vibracao="leve" onPress={aoChamar} style={[estilos.botao, { backgroundColor: SOCORRO.texto }]}><Texto variante="subtitulo" centro style={{ color: SOCORRO.preto }}>{chamar}</Texto></Tocavel>
        <Tocavel accessibilityRole="button" accessibilityLabel={escrever} onPress={aoEscrever} style={estilos.botao}><Texto variante="rotulo" centro style={{ color: SOCORRO.texto }}>{escrever}</Texto></Tocavel>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: { borderRadius: 30, overflow: 'hidden', backgroundColor: SOCORRO.fundo },
  dentro: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 10 },
  alto: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingBottom: 18 },
  titulo: { flex: 1 },
  rostos: { flexDirection: 'row' },
  rosto: { width: 50, height: 50, borderRadius: 25, borderWidth: 3, borderColor: SOCORRO.texto },
  porCima: { marginLeft: -14 },
  botao: { minHeight: 54, justifyContent: 'center', borderRadius: 27, paddingHorizontal: 16 },
});
