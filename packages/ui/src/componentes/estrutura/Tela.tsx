/**
 * Moldura de toda tela: barra do topo fixa (Voltar sempre no canto superior
 * esquerdo, com seta e texto; relatório U5), título grande que rola com o
 * conteúdo e rodapé ancorado para a ação principal.
 *
 * Respeita as áreas do sistema: a barra protege o relógio e a bateria, com o
 * estilo de ícones do tema do app (D2), e o rodapé soma a margem da barra de
 * gestos (D3). Lê as margens dos 4 lados: no iPhone Duo a barra da câmera fica
 * deitada, à esquerda ou à direita (ADR 0044).
 *
 * Em janela larga (dobrável aberto, tablet), o conteúdo fica numa coluna
 * centralizada de até 560 pt (480 pt em formulário), e a tela raiz ganha o
 * título em `display`.
 *
 * Com `aoAtualizar`, puxar a tela para baixo recarrega (ADR 0047). O gesto é
 * atalho: a tela que o usa mantém um botão "Atualizar", porque o leitor de
 * tela não alcança o puxar.
 */
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useTema } from '../../tema/contexto.ts';
import { LARGURA_FORMULARIO, LARGURA_LEITURA } from '../../tema/faixa.ts';
import { BarraDoTopo } from './BarraDoTopo.tsx';
import { CabecalhoDaTela } from './CabecalhoDaTela.tsx';
import { BarraDeStatus, useMargensSeguras } from './MargensSeguras.tsx';
import { RodapeDaTela } from './RodapeDaTela.tsx';

export interface PropsTela {
  readonly titulo: string;
  /** Texto pequeno acima do título (nome do evento, passo 2 de 3). */
  readonly sobretitulo?: string;
  /** No lugar do título: uma capa que já traz o título como cabeçalho (página do evento). */
  readonly capa?: ReactNode;
  readonly rodape?: ReactNode;
  /** Mostra "Voltar" no topo. Sem ele, a tela é raiz (aba). */
  readonly voltar?: () => void;
  readonly rotuloVoltar?: string;
  /** Ação à direita da barra do topo. */
  readonly acao?: ReactNode;
  /** Largura máxima do conteúdo em janela larga. Padrão: leitura (560 pt). */
  readonly largura?: 'leitura' | 'formulario' | 'cheia';
  /** Puxar para atualizar. Mantenha também um botão visível que faça o mesmo. */
  readonly aoAtualizar?: () => void;
  /** Mostra o giro do puxar enquanto a recarga corre. */
  readonly atualizando?: boolean;
  readonly children: ReactNode;
}

const MAXIMA = { leitura: { maxWidth: LARGURA_LEITURA }, formulario: { maxWidth: LARGURA_FORMULARIO }, cheia: {} } as const;

export function Tela({ titulo, capa, sobretitulo, rodape, voltar, rotuloVoltar = 'Voltar', acao, largura = 'leitura', aoAtualizar, atualizando = false, children }: PropsTela) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  const lados = { paddingLeft: margens.left, paddingRight: margens.right };
  const coluna = MAXIMA[largura];
  return (
    <KeyboardAvoidingView style={[estilos.tela, { backgroundColor: cartela.fundo }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <BarraDeStatus />
      <BarraDoTopo voltar={voltar} rotuloVoltar={rotuloVoltar} acao={acao} />
      <ScrollView testID="tela-rolagem" style={lados} contentContainerStyle={[estilos.conteudo, coluna, { paddingBottom: rodape ? espaco['6'] : margens.bottom + espaco['8'] }]} keyboardShouldPersistTaps="handled"
        {...(aoAtualizar
          ? { refreshControl: <RefreshControl testID="tela-atualizar" refreshing={atualizando} onRefresh={aoAtualizar} tintColor={cartela.marca} colors={[cartela.marca]} progressBackgroundColor={cartela.superficie} /> }
          : {})}
      >
        {capa ?? <CabecalhoDaTela titulo={titulo} sobretitulo={sobretitulo} raiz={!voltar} />}
        {children}
      </ScrollView>
      {rodape ? <RodapeDaTela coluna={coluna}>{rodape}</RodapeDaTela> : null}
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  conteudo: { paddingHorizontal: espaco['4'], gap: espaco['4'], width: '100%', alignSelf: 'center' },
});
