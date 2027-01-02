/** Uma sala: a cor dela, o nome, onde fica, quantas pessoas cabem e quantas atividades acontecem ali. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { corDaSala } from './coresDasSalas.ts';

interface Props {
  readonly nome: string;
  readonly detalhe: string;
  readonly usos: string;
  readonly ordem: number;
  readonly onPress: () => void;
}

export function CartaoDaSala({ nome, detalhe, usos, ordem, onPress }: Props) {
  const { cartela } = useTema();
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={[nome, detalhe, usos].filter(Boolean).join('. ')} onPress={onPress} style={[estilos.cartao, { backgroundColor: cartela.superficie }]}>
      <View style={[estilos.cor, { backgroundColor: corDaSala(ordem) }]} />
      <View style={estilos.meio}>
        <View style={estilos.alto}><Texto variante="titulo">{nome}</Texto>{usos ? <Texto variante="legenda" tom="suave">{usos}</Texto> : null}</View>
        {detalhe ? <Texto variante="corpo" tom="suave">{detalhe}</Texto> : null}
      </View>
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  cartao: { padding: 18, borderRadius: 26, flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  cor: { width: 18, height: 18, marginTop: 4, borderRadius: 9 },
  meio: { flex: 1, gap: 5 },
  alto: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: 12 },
});
