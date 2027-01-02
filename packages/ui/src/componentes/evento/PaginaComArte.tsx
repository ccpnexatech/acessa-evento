/**
 * A página do evento: a arte de ponta a ponta fica parada e um painel claro
 * sobe por cima dela quando a pessoa rola. O nome na arte é o título da tela;
 * depois que ele some, aparece pequeno no topo, entre os botões (ADR 0058).
 */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { useTema } from '../../tema/contexto.ts';
import { LARGURA_LEITURA } from '../../tema/faixa.ts';
import { BarraDoTopo } from '../estrutura/BarraDoTopo.tsx';
import { BarraDeStatus, useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { usePuxarDaRolagem } from '../estrutura/puxar.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { FimDaPagina } from './FimDaPagina.tsx';
import { NomeNoTopo } from './NomeNoTopo.tsx';
import { ArteAmpliada } from './ArteAmpliada.tsx';

interface Props {
  readonly nome: string;
  readonly arte?: string | null | undefined;
  readonly tipo?: string | null | undefined;
  readonly voltar: () => void;
  readonly rotuloVoltar?: string;
  readonly acao?: ReactNode;
  /** Ação que flutua no fim da página. */
  readonly rodape?: ReactNode;
  /** Painel mais alto, para a programação caber logo na primeira tela. */
  readonly baixa?: boolean;
  /** Puxar para atualizar (ADR 0047). */
  readonly aoAtualizar?: () => void;
  readonly atualizando?: boolean;
  readonly children: ReactNode;
}

export function PaginaComArte({ nome, arte, tipo, voltar, rotuloVoltar = 'Voltar', acao, rodape, baixa = false, aoAtualizar, atualizando = false, children }: Props) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  const largura = Math.min(useWindowDimensions().width, LARGURA_LEITURA);
  const [passou, setPassou] = useState(false);
  const topo = margens.top + (baixa && ARTES[arteDoEvento(arte, tipo)].topo ? 12 : 44);
  const painel = topo + largura * 0.59;
  const puxar = usePuxarDaRolagem(aoAtualizar, atualizando);
  return (
    <View style={{ flex: 1, backgroundColor: cartela.fundo }}>
      <BarraDeStatus />
      <Anima jeito="capa" className="absolute inset-x-0 top-0" style={{ transformOrigin: ['50%', '40%', 0] }}><ArteAmpliada titulo nome={nome} arte={arte} tipo={tipo} largura={largura} altura={painel + 82} topo={topo} /></Anima>
      <ScrollView testID="tela-rolagem" showsVerticalScrollIndicator={false} scrollEventThrottle={32} onScroll={({ nativeEvent }) => setPassou(nativeEvent.contentOffset.y > painel - topo - 40)} contentContainerStyle={{ flexGrow: 1, paddingTop: painel }} {...puxar}>
        <Anima jeito="painel" style={[estilos.painel, { backgroundColor: cartela.fundo, paddingBottom: margens.bottom + (rodape ? 116 : 48) }]}>{children}</Anima>
      </ScrollView>
      <BarraDoTopo voltar={voltar} rotuloVoltar={rotuloVoltar} acao={acao} semFaixa={!passou} />
      {passou ? <NomeNoTopo nome={nome} /> : null}
      {rodape ? <FimDaPagina>{rodape}</FimDaPagina> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  painel: { flexGrow: 1, gap: 18, width: '100%', maxWidth: LARGURA_LEITURA, alignSelf: 'center', paddingTop: 26, paddingHorizontal: 20, borderTopLeftRadius: 32, borderTopRightRadius: 32 },
});
