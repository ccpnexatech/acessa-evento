/** Aumenta e diminui um valor sem teclado: a hora em que começa, quantos lugares. */
import { StyleSheet, View } from 'react-native';
import { Texto } from '../base/Texto.tsx';
import { Icone } from '../base/Icone.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { useTema } from '../../tema/contexto.ts';

interface Props {
  readonly rotulo: string;
  readonly nota?: string;
  readonly valor: string;
  readonly falaMenos: string;
  readonly falaMais: string;
  readonly onMenos: () => void;
  readonly onMais: () => void;
}

export function Passador({ rotulo, nota, valor, falaMenos, falaMais, onMenos, onMais }: Props) {
  const { cartela } = useTema();
  const botao = [estilos.botao, { backgroundColor: cartela.marcaSuave }];
  return (
    <View style={estilos.linha}>
      <View style={{ flex: 1 }}><Texto variante="corpoForte">{rotulo}</Texto>{nota ? <Texto variante="legenda" tom="suave">{nota}</Texto> : null}</View>
      <Tocavel accessibilityRole="button" accessibilityLabel={falaMenos} vibracao="selecao" onPress={onMenos} style={botao}><Icone nome="menos" tamanho={20} traco={2} /></Tocavel>
      <Texto variante="titulo" centro accessibilityLiveRegion="polite" style={estilos.valor}>{valor}</Texto>
      <Tocavel accessibilityRole="button" accessibilityLabel={falaMais} vibracao="selecao" onPress={onMais} style={botao}><Icone nome="mais" tamanho={20} traco={2} /></Tocavel>
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { minHeight: 62, paddingHorizontal: 4, flexDirection: 'row', alignItems: 'center', gap: 8 },
  botao: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  valor: { minWidth: 70 },
});
