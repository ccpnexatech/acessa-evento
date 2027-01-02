/** O resultado da leitura na tela inteira, para ver de longe: cor, desenho e frase dizem a mesma coisa. */
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { BarraDeStatus, useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { LinhasDoVeredito } from './LinhasDoVeredito.tsx';
import type { LinhaDoVeredito } from './LinhasDoVeredito.tsx';

const VEREDITOS = {
  sucesso: { fundo: '#0b6b47', texto: '#ffffff', icone: 'certo' as NomeIcone },
  aviso: { fundo: '#ffc233', texto: '#111113', icone: 'hora' as NomeIcone },
  erro: { fundo: '#b42318', texto: '#ffffff', icone: 'fechar' as NomeIcone },
} as const;
export type TomDoVeredito = keyof typeof VEREDITOS;

interface Props {
  readonly tom: TomDoVeredito;
  readonly titulo: string;
  /** De quem é e o que aconteceu, uma frase por linha. */
  readonly frases: readonly string[];
  readonly linhas: readonly LinhaDoVeredito[];
  readonly acao: string;
  readonly onAcao: () => void;
  readonly children?: ReactNode;
}

export function PaginaDoVeredito({ tom, titulo, frases, linhas, acao, onAcao, children }: Props) {
  const margens = useMargensSeguras();
  const { fundo, texto: cor, icone } = VEREDITOS[tom];
  return (
    <View style={{ flex: 1, backgroundColor: fundo }}>
      <BarraDeStatus sobre={fundo} />
      <ScrollView contentContainerStyle={[estilos.conteudo, { paddingTop: margens.top + 64 }]}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[estilos.disco, { backgroundColor: cor }]}><Anima jeito="bate"><Icone nome={icone} tamanho={84} traco={2.6} cor={fundo} /></Anima></View>
        <Texto variante="cartaz" accessibilityRole="header" centro style={{ color: cor, marginTop: 14, fontSize: 50, lineHeight: 54 }}>{titulo}</Texto>
        {frases.map((frase) => <Texto key={frase} variante="tituloMedio" peso="400" centro style={{ color: cor, maxWidth: 310 }}>{frase}</Texto>)}
        <View style={estilos.extras}><LinhasDoVeredito linhas={linhas} />{children}</View>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: Math.max(margens.bottom, 16) + 8 }}>
        <Tocavel accessibilityRole="button" accessibilityLabel={acao} vibracao="leve" onPress={onAcao} style={estilos.acao}><Texto variante="tituloCurto" centro style={{ color: '#111113' }}>{acao}</Texto></Tocavel>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  conteudo: { flexGrow: 1, alignItems: 'center', gap: 6, paddingHorizontal: 20, paddingBottom: 20 },
  disco: { width: 148, height: 148, borderRadius: 74, alignItems: 'center', justifyContent: 'center' },
  extras: { width: '100%', maxWidth: 480, gap: 12, marginTop: 16 },
  acao: { minHeight: 72, alignItems: 'center', justifyContent: 'center', borderRadius: 36, backgroundColor: '#ffffff' },
});
