/** Quem recebe o aviso, com quantas pessoas há em cada grupo; depois de enviado, quantas receberam. */
import { View } from 'react-native';
import { Anima, Bloco, OpcaoRadio, Secao, Texto } from '@acessa-evento/ui';
import type { ParaQuem } from './api';
import type { gruposDoAviso } from './recados';

type Props =
  | { readonly enviado: true; readonly total: number }
  | { readonly enviado?: false; readonly grupos: ReturnType<typeof gruposDoAviso>; readonly escolhido: ParaQuem; readonly aoEscolher: (grupo: ParaQuem) => void };

export function ParaQuemVai(props: Props) {
  if (props.enviado) {
    return (
      <Anima jeito="entra" style={{ gap: 16 }}>
        <Bloco><View accessible className="min-h-[68px] flex-row items-center justify-between px-5"><Texto variante="corpoForte">Já está em Avisos, no app</Texto><Texto variante="subtitulo">{props.total}</Texto></View></Bloco>
        <View className="px-1.5"><Texto variante="legenda" tom="suave">Só totais, sem nomes. O aviso também fica na página do evento de quem tem ingresso.</Texto></View>
      </Anima>
    );
  }
  return (
    <Secao titulo="Para quem?">
      <View accessibilityRole="radiogroup" accessibilityLabel="Para quem"><Bloco>{props.grupos.map(({ valor, nome, total }) => <OpcaoRadio key={valor} rotulo={nome} valor={String(total)} marcado={props.escolhido === valor} onPress={() => props.aoEscolher(valor)} />)}</Bloco></View>
    </Secao>
  );
}
