/** Uma pergunta por página: o desenho atrás e uma folha clara que sobe com o título, o campo e a ação. O teclado empurra a folha, nunca a cobre. */
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { BarraDoTopo } from '../estrutura/BarraDoTopo.tsx';
import { BarraDeStatus, useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { LARGURA_DO_DESENHO } from './Cena.tsx';

const FUNDOS = { roxo: '#1c0d3a', petroleo: '#146b6b', violeta: '#5b3a86' } as const;

interface Props {
  readonly cena: ReactNode;
  /** Cor atrás do desenho, que aparece quando a folha é puxada. */
  readonly fundo: keyof typeof FUNDOS;
  /** Onde a folha começa, numa tela de 390. */
  readonly folha: number;
  readonly titulo: string;
  readonly texto?: string;
  readonly voltar?: () => void;
  readonly rotuloVoltar?: string;
  /** Ao lado do Voltar: a barra de partes. */
  readonly centro?: ReactNode;
  readonly rodape: ReactNode;
  readonly children: ReactNode;
}

export function PaginaComFolha({ cena, fundo, folha, titulo, texto, voltar, rotuloVoltar = 'Voltar', centro, rodape, children }: Props) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  const { width: largura, height: altura } = useWindowDimensions();
  const topo = Math.min((folha * largura) / LARGURA_DO_DESENHO, altura * 0.56);
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: FUNDOS[fundo] }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <BarraDeStatus />
      <View style={estilos.cena}>{cena}</View>
      <ScrollView testID="tela-rolagem" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingTop: topo }}>
        <View style={[estilos.folha, { backgroundColor: cartela.fundo, paddingBottom: Math.max(margens.bottom, 16) + 10 }]}>
          <View style={estilos.titulo}>
            <Texto accessibilityRole="header" variante="tituloGrande">{titulo}</Texto>
            {texto ? <Texto variante="corpoGrande" tom="suave">{texto}</Texto> : null}
          </View>
          <View style={estilos.conteudo}>{children}</View>
          <View style={estilos.rodape}>{rodape}</View>
        </View>
      </ScrollView>
      <BarraDoTopo semFaixa voltar={voltar} rotuloVoltar={rotuloVoltar} centro={centro} />
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  cena: { position: 'absolute', left: 0, right: 0, top: 0 },
  folha: { flexGrow: 1, gap: 22, paddingTop: 28, paddingHorizontal: 20, borderTopLeftRadius: 34, borderTopRightRadius: 34 },
  titulo: { gap: 10, paddingHorizontal: 4 },
  conteudo: { flexGrow: 1, gap: 14 },
  rodape: { gap: 6 },
});
