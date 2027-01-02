/** O que dá para fazer num encontro: o botão grande que confirma e a saída discreta embaixo. */
import { StyleSheet, View } from 'react-native';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { SOCORRO } from './cores.ts';

export interface PropsDasAcoes {
  readonly acao: string;
  readonly aoConfirmar: () => void;
  readonly outra: string;
  readonly aoOutra: () => void;
}

export function AcoesDoEncontro({ acao, aoConfirmar, outra, aoOutra }: PropsDasAcoes) {
  const margens = useMargensSeguras();
  return (
    <View style={[estilos.fim, { paddingBottom: Math.max(margens.bottom, 12) + 8 }]}>
      <Tocavel accessibilityRole="button" accessibilityLabel={acao} vibracao="sucesso" onPress={aoConfirmar} style={estilos.acao}><Texto variante="tituloCurto" centro style={{ color: SOCORRO.preto }}>{acao}</Texto></Tocavel>
      <Tocavel accessibilityRole="button" accessibilityLabel={outra} onPress={aoOutra} style={{ minHeight: 48, justifyContent: 'center' }}><Texto variante="corpoForte" centro style={{ color: SOCORRO.texto }}>{outra}</Texto></Tocavel>
    </View>
  );
}

const estilos = StyleSheet.create({
  fim: { gap: 6, paddingHorizontal: 20 },
  acao: { minHeight: 64, justifyContent: 'center', borderRadius: 32, backgroundColor: SOCORRO.texto },
});
