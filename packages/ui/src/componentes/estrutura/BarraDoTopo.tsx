/** Barra fixa do topo da tela: Voltar sempre no canto superior esquerdo, com seta e texto (relatório U5), e a ação à direita. */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { Icone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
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
        <Tocavel accessibilityRole="button" accessibilityLabel={rotuloVoltar} onPress={voltar} style={estilos.voltar} testID="tela-voltar">
          <Icone nome="voltar" cor={cartela.marcaForte} />
          <Texto variante="corpoForte" tom="forte">{rotuloVoltar}</Texto>
        </Tocavel>
      ) : <View />}
      {acao ?? null}
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: espaco['2'], minHeight: 56 },
  voltar: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'], minHeight: 48, paddingHorizontal: espaco['2'], borderRadius: 24 },
});
