/** Linha de quem ou do que foi colocado numa peça: a primeira letra num círculo de cor, o nome, o detalhe e a situação à direita. */
import { StyleSheet, View } from 'react-native';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

/** As quatro cores se revezam; todas passam de 4,5 para 1 com o branco. */
const CORES = ['#1f6f6b', '#a3321a', '#3b3f8f', '#7a1f3d'] as const;

interface Props {
  readonly nome: string;
  readonly detalhe?: string;
  readonly situacao?: string;
  /** A posição na lista decide a cor. */
  readonly ordem: number;
  readonly onPress: () => void;
}

export function LinhaComLetra({ nome, detalhe, situacao, ordem, onPress }: Props) {
  return (
    <Tocavel firme accessibilityRole="button" accessibilityLabel={[nome, detalhe, situacao].filter(Boolean).join(', ')} onPress={onPress} style={estilos.linha}>
      <View style={[estilos.letra, { backgroundColor: CORES[ordem % CORES.length] }]}><Texto variante="subtitulo" tom="branco">{nome.charAt(0).toUpperCase()}</Texto></View>
      <View style={estilos.meio}><Texto variante="corpoForte">{nome}</Texto>{detalhe ? <Texto variante="legenda" tom="suave">{detalhe}</Texto> : null}</View>
      {situacao ? <Texto variante="legenda" peso="500" tom="suave" style={estilos.situacao}>{situacao}</Texto> : null}
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  linha: { minHeight: 72, paddingVertical: 12, paddingLeft: 14, paddingRight: 18, flexDirection: 'row', alignItems: 'center', gap: 13 },
  letra: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  meio: { flex: 1, gap: 3 },
  situacao: { maxWidth: 104, textAlign: 'right' },
});
