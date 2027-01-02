/** Uma página do guia de entrada: o desenho em cima, uma frase embaixo, "Pular" e "Próximo" sempre no mesmo lugar. */
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Botao } from '../acoes/Botao.tsx';
import { Texto } from '../base/Texto.tsx';
import { BarraDeStatus, useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { TextoSobreACena } from './TextoSobreACena.tsx';
import { BarraDePartes } from './BarraDePartes.tsx';

interface Props {
  readonly cena: ReactNode;
  readonly titulo: string;
  readonly texto: string;
  readonly parte: number;
  readonly total: number;
  readonly onPular: () => void;
  readonly onAvancar: () => void;
}

export function PaginaDoGuia({ cena, titulo, texto, parte, total, onPular, onAvancar }: Props) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  return (
    <View style={{ flex: 1, backgroundColor: cartela.fundo }}>
      <BarraDeStatus />
      <Anima key={titulo} jeito="surge" style={estilos.cena}>{cena}</Anima>
      <View style={{ paddingTop: margens.top + 8, paddingHorizontal: 20 }}><BarraDePartes parte={parte} total={total} /></View>
      <ScrollView contentContainerStyle={estilos.texto}>
        <TextoSobreACena>
          <Anima key={titulo} jeito="vem" style={estilos.frases}>
            <Texto accessibilityRole="header" variante="tituloGrande">{titulo}</Texto>
            <Texto variante="corpoGrande" tom="suave">{texto}</Texto>
          </Anima>
        </TextoSobreACena>
      </ScrollView>
      <View style={[estilos.acoes, { paddingBottom: Math.max(margens.bottom, 16) + 12 }]}>
        <Botao variante="texto" rotulo="Pular" onPress={onPular} />
        <View style={estilos.avancar}><Botao rotulo={parte === total ? 'Começar' : 'Próximo'} onPress={onAvancar} /></View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  cena: { position: 'absolute', left: 0, right: 0, top: 0 },
  texto: { flexGrow: 1, justifyContent: 'flex-end' },
  frases: { gap: 10, paddingHorizontal: 28, paddingBottom: 38 },
  acoes: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 20 },
  avancar: { minWidth: 134 },
});
