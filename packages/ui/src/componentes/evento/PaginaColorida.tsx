/** Página que começa na cor do evento e continua num painel claro: números e avisos de quem organiza (ADR 0058). */
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { LARGURA_LEITURA } from '../../tema/faixa.ts';
import { BarraDoTopo } from '../estrutura/BarraDoTopo.tsx';
import { Esmaecer } from '../estrutura/Esmaecer.tsx';
import { BarraDeStatus, useMargensSeguras } from '../estrutura/MargensSeguras.tsx';

interface Props {
  readonly cor: string;
  readonly voltar: () => void;
  readonly rotuloVoltar?: string;
  /** O que fica sobre a cor: o título e o desenho. */
  readonly topo: ReactNode;
  readonly rodape?: ReactNode;
  readonly children: ReactNode;
}

export function PaginaColorida({ cor, voltar, rotuloVoltar = 'Voltar', topo, rodape, children }: Props) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  return (
    <View style={[estilos.pagina, { backgroundColor: cartela.fundo }]}>
      <BarraDeStatus sobre={cor} />
      <View style={[estilos.cor, { backgroundColor: cor }]} />
      <ScrollView testID="tela-rolagem" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={estilos.rolagem}>
        <View style={{ backgroundColor: cor, paddingTop: margens.top + 62 }}>{topo}</View>
        <View style={{ backgroundColor: cor, flexGrow: 1 }}>
          <View style={[estilos.painel, { backgroundColor: cartela.fundo, paddingBottom: margens.bottom + (rodape ? 116 : 48) }]}>{children}</View>
        </View>
      </ScrollView>
      <BarraDoTopo semFaixa voltar={voltar} rotuloVoltar={rotuloVoltar} />
      {rodape ? <View pointerEvents="box-none" style={estilos.fim}><Esmaecer lado="base" altura={margens.bottom + 120} /><View style={{ paddingHorizontal: 20, paddingBottom: Math.max(margens.bottom, 12) + 4 }}>{rodape}</View></View> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  pagina: { flex: 1 },
  cor: { position: 'absolute', left: 0, right: 0, top: 0, height: '50%' },
  rolagem: { flexGrow: 1, width: '100%', maxWidth: LARGURA_LEITURA, alignSelf: 'center' },
  painel: { flexGrow: 1, gap: 18, paddingTop: 26, paddingHorizontal: 20, borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  fim: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
