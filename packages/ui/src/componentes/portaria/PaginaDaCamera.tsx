/** A câmera na tela inteira: em cima, onde a pessoa está e quantos entraram; embaixo, a busca pelo nome. */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { BotaoRedondo } from '../acoes/BotaoRedondo.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { BarraDeStatus, useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { BotaoDaBusca } from './BotaoDaBusca.tsx';
import { Mira } from './Mira.tsx';

interface Props {
  readonly camera: ReactNode;
  readonly onde: string;
  readonly detalhe: string;
  /** Só quando há algo a dizer: sem internet ou leituras esperando. */
  readonly aviso?: string | null;
  readonly luz: boolean;
  readonly onLuz: () => void;
  readonly onOnde: () => void;
  readonly onProcurar: () => void;
  readonly onFechar: () => void;
  /** Embaixo da busca: a troca entre a câmera e os chamados. */
  readonly navegacao?: ReactNode;
}

export function PaginaDaCamera({ camera, onde, detalhe, aviso, luz, onLuz, onOnde, onProcurar, onFechar, navegacao }: Props) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  return (
    <View style={estilos.pagina}>
      <BarraDeStatus sobre={PRETO} />
      <View style={StyleSheet.absoluteFill}>{camera}</View><Mira />
      <View style={[estilos.topo, { top: margens.top + 4, left: margens.left + 20, right: margens.right + 20 }]}>
        <BotaoRedondo icone="fechar" rotulo="Fechar" onPress={onFechar} />
        <View style={estilos.meio}>
          <Tocavel accessibilityRole="button" accessibilityLabel={`${onde}, ${detalhe}`} accessibilityHint="Troca o ponto e mostra a lista deste celular" onPress={onOnde} style={[estilos.onde, { backgroundColor: cartela.superficie }]}>
            <Texto variante="legenda" peso="600" centro>{onde}</Texto>
            <Texto variante="legenda" tom="suave" centro>{detalhe}</Texto>
          </Tocavel>
          {aviso ? <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={[estilos.aviso, { backgroundColor: cartela.avisoSuave }]}><Texto variante="legenda" peso="500" tom="aviso" centro>{aviso}</Texto></View> : null}
        </View>
        <BotaoRedondo icone="raio" rotulo={luz ? 'Apagar a luz' : 'Acender a luz'} onPress={onLuz} />
      </View>
      <View style={[estilos.fim, { bottom: margens.bottom + (navegacao ? 12 : 32) }]}><BotaoDaBusca onPress={onProcurar} />{navegacao}</View>
    </View>
  );
}

const PRETO = '#111113';
const estilos = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: PRETO },
  topo: { position: 'absolute', flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  meio: { flex: 1, gap: 8 },
  onde: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 24 },
  aviso: { borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8 },
  fim: { position: 'absolute', left: 20, right: 20, alignItems: 'center', gap: 22 },
});
