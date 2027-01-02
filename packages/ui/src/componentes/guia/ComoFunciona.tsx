/** "Veja como funciona": uma demonstração curta, na cor do evento, que mostra onde cada resposta vai aparecer. Encolhe inteira em tela baixa, sem cortar nada. */
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { useTema } from '../../tema/contexto.ts';
import { Botao } from '../acoes/Botao.tsx';
import { BotaoRedondo } from '../acoes/BotaoRedondo.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { useVoltarDoAparelho } from '../estrutura/useVoltarDoAparelho.ts';
import { Bolinha } from './Bolinha.tsx';
import { FichaDoPublico } from './FichaDoPublico.tsx';
import { FichaDosCampos } from './FichaDosCampos.tsx';
import { ALTURA_DO_PALCO, bolinhaEm, TOPO } from './modelo.ts';
import type { Guia } from './modelo.ts';
import { estilos } from './estilosDoGuia.ts';
import { useRelogioDoGuia } from './useRelogioDoGuia.ts';

interface Props { readonly guia: Guia; readonly arte?: string | null | undefined; readonly tipo?: string | null | undefined; readonly botao: string; readonly aoSeguir: () => void; readonly aoFechar: () => void }

export function ComoFunciona({ guia, arte, tipo, botao, aoSeguir, aoFechar }: Props) {
  const { reduzirMovimento } = useTema();
  const margens = useMargensSeguras();
  const { width, height } = useWindowDimensions();
  useVoltarDoAparelho(aoFechar);
  const { fundo } = ARTES[arteDoEvento(arte, tipo)];
  const { passo, fim, ir, outro, rotulo } = useRelogioDoGuia(guia.campos.length, reduzirMovimento);
  const sobra = height - margens.top - margens.bottom - 56 - 124;
  const escala = Math.min(width / 390, sobra / ALTURA_DO_PALCO, 1.15);
  return (
    <View accessibilityViewIsModal onAccessibilityEscape={aoFechar} style={[StyleSheet.absoluteFill, { backgroundColor: fundo, paddingTop: margens.top + 4, paddingBottom: margens.bottom + 8 }]}>
      <View style={estilos.topo}><View style={{ flex: 1 }}><Texto variante="tituloGrande" tom="branco" accessibilityRole="header">{guia.titulo}</Texto></View><BotaoRedondo icone="fechar" rotulo="Fechar" onPress={aoFechar} /></View>
      <View style={{ height: ALTURA_DO_PALCO * escala, alignItems: 'center' }}>
        <View style={[estilos.palco, { transform: [{ translateY: (ALTURA_DO_PALCO * (escala - 1)) / 2 }, { scale: escala }] }]}>
          <View style={[estilos.parte, { top: TOPO.ficha }]}><FichaDosCampos guia={guia} passo={passo} aoIr={ir} /></View>
          <View style={estilos.legenda}><Texto variante="tituloMedio" tom="branco" accessibilityLiveRegion="polite">{fim ? 'Pronto. É só isso.' : guia.campos[Math.floor(passo / 2)]?.legenda}</Texto></View>
          <View style={[estilos.parte, { top: TOPO.publico }]}><FichaDoPublico guia={guia} passo={passo} fundo={fundo} /></View>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}><Bolinha {...bolinhaEm(guia, passo)} passo={passo} fim={fim} /></View>
        </View>
      </View>
      <View style={estilos.acoes}>
        <Botao variante="claro" rotulo={botao} onPress={aoSeguir} />
        <Tocavel accessibilityRole="button" accessibilityLabel={rotulo} onPress={outro} style={estilos.outro}><Texto variante="corpoForte" tom="branco" centro>{rotulo}</Texto></Tocavel>
      </View>
    </View>
  );
}

