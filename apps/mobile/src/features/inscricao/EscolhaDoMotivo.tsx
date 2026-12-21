/** Por que a pessoa tem direito à meia. O documento é conferido na entrada, nunca enviado. */
import { View } from 'react-native';
import { Aviso, OpcaoRadio, Paragrafo, Texto } from '@acessa-evento/ui';
import { MOTIVOS_MEIA } from './vocabularioDaInscricao';
import type { MotivoMeia } from './vocabularioDaInscricao';

export function EscolhaDoMotivo({ motivo, aoEscolher }: { readonly motivo: MotivoMeia | null; readonly aoEscolher: (motivo: MotivoMeia) => void }) {
  const aviso = MOTIVOS_MEIA.find((opcao) => opcao.valor === motivo)?.aviso ?? null;
  return (
    <>
      <Texto variante="subtitulo" accessibilityRole="header">Por que você tem direito à meia?</Texto>
      <View accessibilityRole="radiogroup" accessibilityLabel="Motivo da meia-entrada" className="gap-2">
        {MOTIVOS_MEIA.map((opcao) => (
          <OpcaoRadio key={opcao.valor} rotulo={opcao.rotulo} dica={opcao.dica ?? null} marcado={opcao.valor === motivo} onPress={() => aoEscolher(opcao.valor)} />
        ))}
      </View>
      {aviso ? <Aviso tom="info" titulo={aviso} /> : <Paragrafo secundario>Não pedimos foto nem número de documento. Ele é conferido na entrada.</Paragrafo>}
    </>
  );
}
