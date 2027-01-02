/** Uma data da faixa: o dia da semana em cima e o número num círculo; entre o começo e o fim, uma tira liga os dias. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export const LARGURA_DO_DIA = 52;

export interface DataDoMes {
  /** "2027-01-24". */
  readonly dia: string;
  readonly numero: string;
  /** "dom". */
  readonly semana: string;
  /** "domingo, 24 de janeiro". */
  readonly fala: string;
  readonly passou: boolean;
}

interface Props extends DataDoMes { readonly inicio: string | null; readonly fim: string | null; readonly onPress: () => void }

export function DataDaFaixa({ dia, numero, semana, fala, passou, inicio, fim, onPress }: Props) {
  const { cartela } = useTema();
  const ponta = dia === inicio || dia === fim;
  const noMeio = Boolean(inicio && fim && dia >= inicio && dia <= fim);
  const cor = passou ? cartela.bordaControle : undefined;
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={passou ? `${fala}, já passou` : fala} accessibilityState={{ selected: ponta || noMeio, disabled: passou }} disabled={passou} vibracao="selecao" onPress={onPress} style={estilos.data}>
      {noMeio ? <View style={[estilos.tira, { left: dia === inicio ? 26 : 0, right: dia === fim ? 26 : 0, backgroundColor: cartela.borda }]} /> : null}
      <Texto variante="legenda" tom="suave" centro maxFontSizeMultiplier={1.2} style={[estilos.semana, cor ? { color: cor } : null]}>{semana}</Texto>
      <View style={[estilos.numero, ponta && { backgroundColor: cartela.marca }]}><Texto variante="tituloCurto" tom={ponta ? 'sobreMarca' : 'texto'} maxFontSizeMultiplier={1.2} style={cor ? { color: cor } : null}>{numero}</Texto></View>
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  data: { width: LARGURA_DO_DIA, minHeight: 72, alignItems: 'center' },
  tira: { position: 'absolute', bottom: 2, height: 44 },
  semana: { height: 24, fontSize: 14, lineHeight: 18 },
  numero: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
