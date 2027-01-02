/** A página inteira de um encontro: quem vai até a pessoa, ou quem está esperando e onde. Serve aos dois lados do chamado. */
import { ScrollView, StyleSheet, View } from 'react-native';
import { Avatar } from '../pessoas/Avatar.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { BarraDoTopo } from '../estrutura/BarraDoTopo.tsx';
import { useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { SOCORRO } from './cores.ts';
import { Toldo } from './Toldo.tsx';

interface Props {
  readonly nome: string;
  /** Uma linha antes do título: "Rita Campos espera na". */
  readonly acima?: string;
  readonly titulo: string;
  readonly texto?: string;
  /** O que mais importa saber, destacado: "Fale em Libras". */
  readonly lembrete?: string | null;
  readonly acao: string;
  readonly aoConfirmar: () => void;
  readonly outra: string;
  readonly aoOutra: () => void;
  /** Sai da página sem encerrar nada. */
  readonly voltar?: () => void;
}

export function PaginaDeEncontro({ nome, acima, titulo, texto, lembrete, acao, aoConfirmar, outra, aoOutra, voltar }: Props) {
  const margens = useMargensSeguras();
  const branco = { color: SOCORRO.texto };
  return (
    <View style={estilos.pagina}>
      <Toldo listras={8} altura={100} />
      <ScrollView contentContainerStyle={estilos.meio}>
        <Anima jeito="bate" style={estilos.halo}><Avatar nome={nome} tamanho={140} /></Anima>
        {acima ? <Texto variante="campo" peso="500" centro style={branco}>{acima}</Texto> : null}
        <Texto accessibilityRole="header" accessibilityLiveRegion="polite" variante="cartaz" centro style={branco}>{titulo}</Texto>
        {texto ? <Texto variante="corpoGrande" centro style={branco}>{texto}</Texto> : null}
        {lembrete ? <View style={estilos.lembrete}><Texto variante="subtitulo" centro style={{ color: SOCORRO.preto }}>{lembrete}</Texto></View> : null}
      </ScrollView>
      <BarraDoTopo semFaixa voltar={voltar} rotuloVoltar="Voltar" />
      <View style={[estilos.fim, { paddingBottom: Math.max(margens.bottom, 12) + 8 }]}>
        <Tocavel accessibilityRole="button" accessibilityLabel={acao} vibracao="sucesso" onPress={aoConfirmar} style={estilos.acao}><Texto variante="tituloCurto" centro style={{ color: SOCORRO.preto }}>{acao}</Texto></Tocavel>
        <Tocavel accessibilityRole="button" accessibilityLabel={outra} onPress={aoOutra} style={{ minHeight: 48, justifyContent: 'center' }}><Texto variante="corpoForte" centro style={branco}>{outra}</Texto></Tocavel>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: SOCORRO.fundo },
  meio: { flexGrow: 1, alignItems: 'center', gap: 8, paddingHorizontal: 24, paddingTop: 48, paddingBottom: 20 },
  halo: { marginBottom: 18, borderWidth: 6, borderColor: SOCORRO.texto, borderRadius: 80, boxShadow: '0 0 0 24px rgba(255, 255, 255, 0.1)' },
  lembrete: { marginTop: 12, minHeight: 44, justifyContent: 'center', borderRadius: 22, paddingHorizontal: 18, paddingVertical: 8, backgroundColor: SOCORRO.texto },
  fim: { gap: 6, paddingHorizontal: 20 },
  acao: { minHeight: 64, justifyContent: 'center', borderRadius: 32, backgroundColor: SOCORRO.texto },
});
