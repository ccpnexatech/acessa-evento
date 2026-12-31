/** Barra fixa do topo da tela: Voltar sempre no canto superior esquerdo, num botão redondo que diz o nome ao leitor de tela (ADR 0056), e a ação à direita. */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { useMargensSeguras } from './MargensSeguras.tsx';

interface Props {
  readonly voltar?: (() => void) | undefined;
  readonly rotuloVoltar: string;
  readonly acao?: ReactNode;
}

export function BarraDoTopo({ voltar, rotuloVoltar, acao }: Props) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  return (
    <View style={[estilos.barra, { paddingLeft: margens.left + espaco['2'], paddingRight: margens.right + espaco['2'], paddingTop: margens.top + espaco['2'], backgroundColor: cartela.fundo }]}>
      {voltar ? (
        <Tocavel accessibilityRole="button" accessibilityLabel={rotuloVoltar} onPress={voltar} style={[estilos.voltar, { backgroundColor: cartela.superficie, borderColor: cartela.borda }]} testID="tela-voltar">
          <Icone nome={rotuloVoltar.startsWith('Fechar') ? 'fechar' : 'voltar'} cor={cartela.texto} />
        </Tocavel>
      ) : <View />}
      {acao ?? null}
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: espaco['2'], minHeight: 56 },
  voltar: { width: 48, height: 48, marginLeft: espaco['2'], alignItems: 'center', justifyContent: 'center', borderRadius: 24, borderWidth: StyleSheet.hairlineWidth },
});
