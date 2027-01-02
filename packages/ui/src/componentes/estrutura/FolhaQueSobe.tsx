/** Uma folha que sobe do fim da tela sobre o que já estava aberto. Tocar fora ou voltar desce de novo; os botões ficam sempre à vista, e só o meio rola. */
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { BotaoRedondo } from '../acoes/BotaoRedondo.tsx';
import { Paragrafo } from '../base/Paragrafo.tsx';
import { Texto } from '../base/Texto.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { AcoesDaFolha } from './AcoesDaFolha.tsx';
import type { PropsDasAcoes } from './AcoesDaFolha.tsx';
import { useMargensSeguras } from './MargensSeguras.tsx';
import { useVoltarDoAparelho } from './useVoltarDoAparelho.ts';

export interface PropsDaFolha extends PropsDasAcoes {
  readonly titulo: string;
  readonly texto?: string;
  readonly onFechar: () => void;
  /** Um X no canto: para folha comprida ou sem botão de sair. */
  readonly comFechar?: boolean;
  readonly children?: ReactNode;
}

export function FolhaQueSobe({ titulo, texto, onFechar, comFechar = false, children, ...acoes }: PropsDaFolha) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  const { width, height } = useWindowDimensions();
  useVoltarDoAparelho(onFechar);
  return (
    <KeyboardAvoidingView accessibilityViewIsModal onAccessibilityEscape={onFechar} behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={estilos.fora}>
      <Anima jeito="veu" style={estilos.veu}><Pressable accessibilityRole="button" accessibilityLabel="Fechar a folha" onPress={onFechar} style={{ width, height }} /></Anima>
      <Anima jeito="folha" style={[estilos.folha, { backgroundColor: cartela.superficie, maxHeight: height - margens.top - 16, marginBottom: Math.max(8, margens.bottom - 8) }]}>
        <View style={estilos.topo}>
          <View style={{ flex: 1, gap: 9 }}><Texto variante="destaque" accessibilityRole="header">{titulo}</Texto>{texto ? <Paragrafo secundario>{texto}</Paragrafo> : null}</View>
          {comFechar ? <View style={estilos.fechar}><BotaoRedondo icone="fechar" rotulo="Fechar" onPress={onFechar} cinza /></View> : null}
        </View>
        {children ? <ScrollView style={estilos.meio} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={estilos.conteudo}>{children}</ScrollView> : null}
        <AcoesDaFolha {...acoes} />
      </Anima>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  fora: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end' },
  veu: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(17,17,19,0.42)' },
  folha: { marginHorizontal: 8, paddingTop: 30, paddingHorizontal: 20, paddingBottom: 18, borderRadius: 36 },
  topo: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 4 },
  fechar: { marginTop: -10, marginRight: -8 },
  meio: { flexShrink: 1, marginHorizontal: -20 },
  conteudo: { gap: 18, paddingTop: 18, paddingHorizontal: 20 },
});
