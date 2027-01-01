/** Por que a pessoa tem direito à meia. O documento é conferido na entrada, nunca enviado. */
import { View } from 'react-native';
import { Aviso, Bloco, OpcaoRadio, Paragrafo, Texto, Titulo } from '@acessa-evento/ui';
import { MOTIVOS_MEIA } from './vocabularioDaInscricao';
import type { MotivoMeia } from './vocabularioDaInscricao';

export function EscolhaDoMotivo({ motivo, aoEscolher }: { readonly motivo: MotivoMeia | null; readonly aoEscolher: (motivo: MotivoMeia) => void }) {
  const aviso = MOTIVOS_MEIA.find((opcao) => opcao.valor === motivo)?.aviso ?? null;
  return (
    <>
      <Titulo nivel="secao" className="mt-2 px-1">Por que meia?</Titulo>
      <Texto tom="suave" className="px-1">Só a portaria vê a sua resposta.</Texto>
      <View accessibilityRole="radiogroup" accessibilityLabel="Motivo da meia-entrada" >
        <Bloco>{MOTIVOS_MEIA.map((opcao) => (
          <OpcaoRadio key={opcao.valor} rotulo={opcao.rotulo} dica={opcao.dica ?? null} marcado={opcao.valor === motivo} onPress={() => aoEscolher(opcao.valor)} />
        ))}</Bloco>
      </View>
      {aviso ? <Aviso tom="info" titulo={aviso} /> : <Paragrafo secundario>Não pedimos foto nem número de documento. Ele é conferido na entrada.</Paragrafo>}
    </>
  );
}
