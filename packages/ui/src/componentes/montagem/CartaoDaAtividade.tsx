/** Uma atividade na programação de quem organiza: a sala na cor dela, até que horas vai, quem fala e, se algo se atropela, o aviso em texto. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { corDaSala } from './coresDasSalas.ts';

interface Props {
  readonly titulo: string;
  readonly sala: string;
  /** A posição da sala na lista decide a cor; nulo é sem sala. */
  readonly ordemDaSala: number | null;
  readonly ate: string;
  readonly detalhe: string;
  readonly alerta: string;
  /** Há outra na mesma hora: o cartão é mais estreito, para a próxima aparecer. */
  readonly dividido: boolean;
  readonly onPress: () => void;
}

export function CartaoDaAtividade({ titulo, sala, ordemDaSala, ate, detalhe, alerta, dividido, onPress }: Props) {
  const { cartela } = useTema();
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={[titulo, sala, `até ${ate}`, detalhe, alerta].filter(Boolean).join('. ')} onPress={onPress}
      style={[estilos.cartao, { backgroundColor: cartela.superficie, width: dividido ? 238 : 284 }]}>
      <View style={estilos.topo}>
        <View style={[estilos.sala, { backgroundColor: corDaSala(ordemDaSala) }]}><Texto variante="legenda" peso="600" tom="branco" style={estilos.pequeno}>{sala}</Texto></View>
        <Texto variante="legenda" tom="suave">{`até ${ate}`}</Texto>
      </View>
      <Texto variante="tituloCurto" style={estilos.titulo}>{titulo}</Texto>
      <View style={estilos.fim}>
        {detalhe ? <Texto variante="legenda" tom="suave">{detalhe}</Texto> : null}
        {alerta ? <Texto variante="legenda" peso="500" tom="erro" style={estilos.pequeno}>{alerta}</Texto> : null}
      </View>
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  cartao: { minHeight: 146, paddingVertical: 16, paddingHorizontal: 18, borderRadius: 26 },
  topo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sala: { flexShrink: 1, minHeight: 30, paddingHorizontal: 13, paddingVertical: 5, borderRadius: 15, justifyContent: 'center' },
  pequeno: { fontSize: 14, lineHeight: 18 },
  titulo: { marginTop: 12 },
  fim: { marginTop: 'auto', paddingTop: 10, gap: 6 },
});
