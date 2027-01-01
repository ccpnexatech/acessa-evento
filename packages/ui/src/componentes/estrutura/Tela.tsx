/**
 * Moldura de toda tela: botões que flutuam no topo (Voltar sempre no canto
 * superior esquerdo), título grande que rola com o conteúdo e a ação
 * principal presa no fim, sobre uma faixa que some (ADR 0058).
 *
 * Respeita as áreas do sistema: o topo protege o relógio e a bateria, com o
 * estilo de ícones do tema do app (D2), e o fim soma a margem da barra de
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
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { LARGURA_FORMULARIO, LARGURA_LEITURA } from '../../tema/faixa.ts';
import { BarraDoTopo } from './BarraDoTopo.tsx';
import { CabecalhoDaTela } from './CabecalhoDaTela.tsx';
import { BarraDeStatus, useMargensSeguras } from './MargensSeguras.tsx';
import type { PropsTela } from './propsDaTela.ts';
import { usePuxarDaRolagem } from './puxar.tsx';
import { RodapeDaTela } from './RodapeDaTela.tsx';

const MAXIMA = { leitura: { maxWidth: LARGURA_LEITURA }, formulario: { maxWidth: LARGURA_FORMULARIO }, cheia: {} } as const;

export function Tela({ titulo, capa, sobretitulo, texto, rodape, voltar, rotuloVoltar = 'Voltar', naAba = false, acao, largura = 'leitura', aoAtualizar, atualizando = false, centro, rolagem, preso, children }: PropsTela) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  const [alturaDoRodape, setAlturaDoRodape] = useState(96);
  const puxar = usePuxarDaRolagem(aoAtualizar, atualizando);
  const coluna = MAXIMA[largura];
  const raiz = !voltar;
  // Na aba, o fim da tela passa por baixo da navegação flutuante (100 pt) e ainda sobra respiro.
  const fim = rodape ? alturaDoRodape + 24 : raiz || naAba ? margens.bottom + 118 : margens.bottom + 48;
  const lados = { paddingTop: margens.top + (raiz ? 12 : 68), paddingBottom: fim, paddingLeft: margens.left + (raiz ? 24 : 20), paddingRight: margens.right + (raiz ? 24 : 20) };
  return (
    <KeyboardAvoidingView style={[estilos.tela, { backgroundColor: cartela.fundo }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <BarraDeStatus />
      <ScrollView testID="tela-rolagem" showsVerticalScrollIndicator={false} contentContainerStyle={[estilos.conteudo, coluna, lados]} keyboardShouldPersistTaps="handled"
        {...(rolagem ? { ref: rolagem.ref, scrollEventThrottle: 32, onScroll: ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => rolagem.aoRolar(nativeEvent.contentOffset.y) } : {})}
        {...puxar}
      >
        {centro ? null : capa ?? <CabecalhoDaTela titulo={titulo} sobretitulo={sobretitulo} texto={texto} raiz={raiz} acao={raiz ? acao : undefined} />}
        {children}
      </ScrollView>
      {preso ? <View style={[estilos.preso, { backgroundColor: cartela.fundo, paddingTop: margens.top }]}>{preso}</View> : null}
      <BarraDoTopo voltar={voltar} rotuloVoltar={rotuloVoltar} acao={raiz ? undefined : acao} centro={centro} />
      {rodape ? <RodapeDaTela coluna={coluna} altura={alturaDoRodape} aoMedir={setAlturaDoRodape}>{rodape}</RodapeDaTela> : null}
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  preso: { position: 'absolute', left: 0, right: 0, top: 0, paddingBottom: 4 },
  conteudo: { gap: 18, width: '100%', alignSelf: 'center' },
});
