/** Uma folha que sobe do fim da tela sobre o que já estava aberto: tocar fora ou em "Fechar" desce de novo. */
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { BotaoRedondo } from '../acoes/BotaoRedondo.tsx';
import { Texto } from '../base/Texto.tsx';
import { useMargensSeguras } from './MargensSeguras.tsx';
import { Surge } from './Surge.tsx';

export function FolhaQueSobe({ titulo, onFechar, children }: { readonly titulo: string; readonly onFechar: () => void; readonly children: ReactNode }) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  return (
    <KeyboardAvoidingView accessibilityViewIsModal onAccessibilityEscape={onFechar} behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={estilos.fora}>
      <Pressable accessible={false} importantForAccessibility="no" onPress={onFechar} style={estilos.sombra} />
      <Surge jeito="sobe">
        <View style={[estilos.folha, { backgroundColor: cartela.fundo, paddingBottom: Math.max(margens.bottom, 16) + 8 }]}>
          <View style={estilos.topo}>
            <View style={{ flex: 1 }}><Texto variante="destaque" accessibilityRole="header">{titulo}</Texto></View>
            <BotaoRedondo icone="fechar" rotulo="Fechar a folha" onPress={onFechar} />
          </View>
          <ScrollView style={{ maxHeight: 420 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 12 }}>{children}</ScrollView>
        </View>
      </Surge>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  fora: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end' },
  sombra: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(17,17,19,0.38)' },
  folha: { gap: 14, paddingTop: 20, paddingHorizontal: 20, borderTopLeftRadius: 34, borderTopRightRadius: 34 },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 4 },
});
