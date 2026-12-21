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
import { useContext } from 'react';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { espaco } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { LARGURA_FORMULARIO, LARGURA_LEITURA } from '../../tema/faixa.ts';
import { Icone } from '../base/Icone.tsx';
import { Texto, Titulo } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

const SEM_MARGEM = { top: 0, bottom: 0, left: 0, right: 0 };

/** Margens do sistema; fora de um SafeAreaProvider (testes), zero. */
export function useMargensSeguras() {
  return useContext(SafeAreaInsetsContext) ?? SEM_MARGEM;
}

export function BarraDeStatus() {
  const { modo } = useTema();
  // Edge-to-edge: a barra é transparente; só o estilo dos ícones segue o tema do app.
  return <StatusBar barStyle={modo === 'escuro' ? 'light-content' : 'dark-content'} />;
}

export interface PropsTela {
  readonly titulo: string;
  /** Texto pequeno acima do título (nome do evento, passo 2 de 3). */
  readonly sobretitulo?: string;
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

export function Tela({ titulo, sobretitulo, rodape, voltar, rotuloVoltar = 'Voltar', acao, largura = 'leitura', aoAtualizar, atualizando = false, children }: PropsTela) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  const lados = { paddingLeft: margens.left, paddingRight: margens.right };
  const coluna = MAXIMA[largura];
  return (
    <KeyboardAvoidingView style={[estilos.tela, { backgroundColor: cartela.fundo }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <BarraDeStatus />
      <View style={[estilos.barra, { paddingLeft: margens.left + espaco['2'], paddingRight: margens.right + espaco['2'] }, { paddingTop: margens.top + espaco['2'], backgroundColor: cartela.fundo }]}>
        {voltar ? (
          <Tocavel accessibilityRole="button" accessibilityLabel={rotuloVoltar} onPress={voltar} style={estilos.voltar} testID="tela-voltar">
            <Icone nome="voltar" cor={cartela.marcaForte} />
            <Texto variante="corpoForte" tom="forte">{rotuloVoltar}</Texto>
          </Tocavel>
        ) : <View />}
        {acao ?? null}
      </View>
      <ScrollView testID="tela-rolagem" style={lados} contentContainerStyle={[estilos.conteudo, coluna, { paddingBottom: rodape ? espaco['6'] : margens.bottom + espaco['8'] }]} keyboardShouldPersistTaps="handled"
        {...(aoAtualizar
          ? { refreshControl: <RefreshControl testID="tela-atualizar" refreshing={atualizando} onRefresh={aoAtualizar} tintColor={cartela.marca} colors={[cartela.marca]} progressBackgroundColor={cartela.superficie} /> }
          : {})}
      >
        <View style={estilos.cabecalho}>
          {sobretitulo ? <Texto variante="rotulo" tom="suave">{sobretitulo}</Texto> : null}
          {/* Tela raiz (aba) abre com o título grande; tela com Voltar, com o título de tela. */}
          <Titulo variante={voltar ? 'tituloGrande' : 'display'}>{titulo}</Titulo>
        </View>
        {children}
      </ScrollView>
      {rodape ? (
        <View style={[estilos.rodape, lados, { paddingBottom: margens.bottom + espaco['4'], borderTopColor: cartela.borda, backgroundColor: cartela.fundo }]}>
          <View style={[estilos.colunaRodape, coluna]}>{rodape}</View>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  barra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: espaco['2'], minHeight: 56 },
  voltar: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'], minHeight: 48, paddingHorizontal: espaco['2'], borderRadius: 24 },
  conteudo: { paddingHorizontal: espaco['4'], gap: espaco['4'], width: '100%', alignSelf: 'center' },
  cabecalho: { gap: espaco['1'], paddingTop: espaco['2'] },
  rodape: { paddingTop: espaco['3'], borderTopWidth: StyleSheet.hairlineWidth },
  colunaRodape: { paddingHorizontal: espaco['4'], gap: espaco['2'], width: '100%', alignSelf: 'center' },
});
