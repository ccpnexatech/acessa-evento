/** Só na meia-entrada: por que a pessoa tem direito e o que levar. O documento é conferido na entrada, nunca enviado. */
import { View } from 'react-native';
import { Bloco, Botao, MensagemErro, OpcaoRadio, Tela, Texto } from '@acessa-evento/ui';
import { reaisCurto } from '../../shared/formato';
import type { TipoIngresso } from './modelo';
import type { TopoDoPasso } from './topoDoPasso';
import { MOTIVOS_MEIA } from './vocabularioDaInscricao';
import type { MotivoMeia } from './vocabularioDaInscricao';

interface Props {
  readonly topo: TopoDoPasso;
  readonly tipo: TipoIngresso | null;
  readonly motivo: MotivoMeia | null;
  readonly erro: string | null;
  readonly aoEscolher: (motivo: MotivoMeia) => void;
  readonly aoContinuar: () => void;
}

export function EtapaMotivo({ topo, tipo, motivo, erro, aoEscolher, aoContinuar }: Props) {
  return (
    <Tela {...topo} titulo="Por que meia?" texto="Só a portaria vê a sua resposta." rodape={<Botao rotulo={tipo?.precoCentavos ? `Continuar, ${reaisCurto(tipo.precoCentavos)}` : 'Continuar'} onPress={aoContinuar} />}>
      <View accessibilityRole="radiogroup" accessibilityLabel="Motivo da meia-entrada">
        <Bloco>{MOTIVOS_MEIA.map(({ valor, rotulo, dica }) => <OpcaoRadio key={valor} rotulo={rotulo} dica={dica} marcado={valor === motivo} onPress={() => aoEscolher(valor)} />)}</Bloco>
      </View>
      <MensagemErro texto={erro} />
      <Texto variante="legenda" tom="suave" className="px-1.5">Não pedimos foto nem número de documento.</Texto>
    </Tela>
  );
}
