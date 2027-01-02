/** A câmera na tela inteira: em cima, onde a pessoa está e quantos entraram; embaixo, a busca pelo nome. */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { BotaoRedondo } from '../acoes/BotaoRedondo.tsx';
import { BarraDeStatus, useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { BotaoDaBusca } from './BotaoDaBusca.tsx';
import { Mira } from './Mira.tsx';
import { OndeEstaOLeitor } from './OndeEstaOLeitor.tsx';
import type { PropsDoLugar } from './OndeEstaOLeitor.tsx';

interface Props extends PropsDoLugar {
  readonly camera: ReactNode;
  readonly luz: boolean;
  readonly onLuz: () => void;
  readonly onProcurar: () => void;
  readonly onFechar: () => void;
  /** Embaixo da busca: a troca entre a câmera e os chamados. */
  readonly navegacao?: ReactNode;
}

export function PaginaDaCamera({ camera, onde, detalhe, aviso, luz, onLuz, onOnde, onProcurar, onFechar, navegacao }: Props) {
  const margens = useMargensSeguras();
  return (
    <View style={estilos.pagina}>
      <BarraDeStatus sobre={PRETO} />
      <View style={StyleSheet.absoluteFill}>{camera}</View><Mira />
      <View style={[estilos.topo, { top: margens.top + 4, left: margens.left + 20, right: margens.right + 20 }]}>
        <BotaoRedondo icone="fechar" rotulo="Fechar" onPress={onFechar} />
        <OndeEstaOLeitor onde={onde} detalhe={detalhe} aviso={aviso} onOnde={onOnde} />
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
  fim: { position: 'absolute', left: 20, right: 20, alignItems: 'center', gap: 22 },
});
