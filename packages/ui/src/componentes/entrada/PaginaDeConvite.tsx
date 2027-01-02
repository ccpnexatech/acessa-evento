/** O convite para entrar: as artes em cima, o título centrado e as ações embaixo. */
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { BarraDeStatus, useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { TextoSobreACena } from './TextoSobreACena.tsx';
import { CenaDeArtes } from './CenaDeArtes.tsx';

export function PaginaDeConvite({ titulo, children }: { readonly titulo: string; readonly children: ReactNode }) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  return (
    <View style={{ flex: 1, backgroundColor: cartela.fundo }}>
      <BarraDeStatus />
      <View style={estilos.cena}><CenaDeArtes altura={560} /></View>
      <ScrollView contentContainerStyle={[estilos.conteudo, { paddingTop: margens.top + 200, paddingBottom: Math.max(margens.bottom, 12) + 8 }]}>
        <TextoSobreACena>
          <View style={estilos.titulo}><Texto accessibilityRole="header" variante="tituloGrande" centro>{titulo}</Texto></View>
          <View style={estilos.acoes}>{children}</View>
        </TextoSobreACena>
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  cena: { position: 'absolute', left: 0, right: 0, top: 0 },
  conteudo: { flexGrow: 1, justifyContent: 'flex-end', width: '100%' },
  titulo: { paddingHorizontal: 52, paddingBottom: 22 },
  acoes: { gap: 12, width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20 },
});
