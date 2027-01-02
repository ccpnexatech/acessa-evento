/** Os últimos dias sobre a cor do evento: tocar num dia mostra a plateia como estava nele. */
import { StyleSheet, View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

interface Props {
  readonly dias: readonly { readonly dia: string; readonly nome: string; readonly fala: string }[];
  readonly escolhido: string;
  readonly arte?: string | null | undefined;
  readonly tipo?: string | null | undefined;
  readonly aoEscolher: (dia: string) => void;
}

export function DiasNaCor({ dias, escolhido, arte, tipo, aoEscolher }: Props) {
  const { fundo, texto } = ARTES[arteDoEvento(arte, tipo)];
  return (
    <View accessibilityLabel="Ver outro dia" style={[estilos.dias, { backgroundColor: fundo }]}>
      {dias.map(({ dia, nome, fala }) => {
        const ativo = dia === escolhido;
        return (
          <View key={dia} style={estilos.casa}>
            <Tocavel accessibilityRole="button" accessibilityLabel={fala} accessibilityState={{ selected: ativo }} vibracao="selecao" onPress={() => aoEscolher(dia)} style={[estilos.dia, ativo && { backgroundColor: texto }]}>
              <Texto variante="legenda" peso="600" centro maxFontSizeMultiplier={1.3} style={{ color: ativo ? fundo : texto }}>{nome}</Texto>
            </Tocavel>
          </View>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  dias: { height: 88, paddingTop: 12, paddingHorizontal: 12, flexDirection: 'row' },
  casa: { flex: 1 },
  dia: { height: 48, borderRadius: 24, justifyContent: 'center' },
});
