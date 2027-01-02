/** Página inteira na cor do evento, com a arte grande, para dizer que algo está em andamento e o que já foi feito. */
import { Image, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { Botao } from '../acoes/Botao.tsx';
import { Texto } from '../base/Texto.tsx';
import { BarraDoTopo } from '../estrutura/BarraDoTopo.tsx';
import { Bloco } from '../estrutura/Bloco.tsx';
import { BarraDeStatus, useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { PassoDaEspera } from './PassoDaEspera.tsx';
import type { Passo } from './PassoDaEspera.tsx';

/** A imagem da arte tem também o pedaço que fica atrás do canhoto; aqui só aparece o desenho. */
const ARTE_INTEIRA = 342 / 246;

interface Props {
  readonly arte?: string | null | undefined;
  readonly tipo?: string | null | undefined;
  readonly titulo: string;
  readonly texto: string;
  readonly passos: readonly Passo[];
  readonly botao: string;
  readonly aoSeguir: () => void;
  /** Sem ele, a página é o fim de um caminho e só tem o botão. */
  readonly voltar?: () => void;
  /** Só a cor do evento, sem o desenho: uma notícia curta. */
  readonly soTexto?: boolean;
}

export function PaginaDeEspera({ arte, tipo, titulo, texto, passos, botao, aoSeguir, voltar, soTexto = false }: Props) {
  const margens = useMargensSeguras();
  const largura = Math.min(useWindowDimensions().width, 560);
  const { fundo, texto: cor, imagem } = ARTES[arteDoEvento(arte, tipo)];
  return (
    <View style={{ flex: 1, backgroundColor: fundo }}>
      <BarraDeStatus sobre={fundo} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[estilos.rolagem, { paddingBottom: Math.max(margens.bottom, 12) + 8 }]}>
        {soTexto ? <View style={{ height: margens.top + 104 }} /> : <Image source={imagem} resizeMode="cover" accessible={false} style={{ width: largura * ARTE_INTEIRA, height: largura / 1.5, marginTop: margens.top }} />}
        <Anima jeito="entra" style={estilos.texto}>
          <Texto variante="cartaz" accessibilityRole="header" style={{ color: cor }}>{titulo}</Texto>
          <Texto variante="campo" style={{ color: cor }}>{texto}</Texto>
        </Anima>
        <View style={estilos.fim}>
          {passos.length ? <Bloco>{passos.map((passo) => <PassoDaEspera key={passo.titulo} {...passo} />)}</Bloco> : null}
          <Botao variante="claro" rotulo={botao} onPress={aoSeguir} />
        </View>
      </ScrollView>
      <BarraDoTopo semFaixa voltar={voltar} rotuloVoltar="Voltar" />
    </View>
  );
}

const estilos = StyleSheet.create({
  rolagem: { flexGrow: 1 },
  texto: { gap: 16, paddingHorizontal: 24, paddingBottom: 32 },
  fim: { marginTop: 'auto', gap: 14, paddingHorizontal: 20 },
});
