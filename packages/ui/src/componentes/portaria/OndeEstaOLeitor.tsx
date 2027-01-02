/** Em cima da câmera: o ponto em que o celular está, quantos entraram e, se preciso, o aviso de internet ou de fila. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export interface PropsDoLugar {
  readonly onde: string;
  readonly detalhe: string;
  /** Só quando há algo a dizer: sem internet ou leituras esperando. */
  readonly aviso?: string | null;
  readonly onOnde: () => void;
}

export function OndeEstaOLeitor({ onde, detalhe, aviso, onOnde }: PropsDoLugar) {
  const { cartela } = useTema();
  return (
    <View style={estilos.meio}>
      <Tocavel accessibilityRole="button" accessibilityLabel={`${onde}, ${detalhe}`} accessibilityHint="Troca o ponto e mostra a lista deste celular" onPress={onOnde} style={[estilos.onde, { backgroundColor: cartela.superficie }]}>
        <Texto variante="legenda" peso="600" centro>{onde}</Texto>
        <Texto variante="legenda" tom="suave" centro>{detalhe}</Texto>
      </Tocavel>
      {aviso ? <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={[estilos.aviso, { backgroundColor: cartela.avisoSuave }]}><Texto variante="legenda" peso="500" tom="aviso" centro>{aviso}</Texto></View> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  meio: { flex: 1, gap: 8 },
  onde: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 24 },
  aviso: { borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8 },
});
