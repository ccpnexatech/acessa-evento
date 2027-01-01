/** Passo 1: o tipo de ingresso e, se for meia, o motivo. */
import type { TopoDoPasso } from './topoDoPasso';
import { View } from 'react-native';
import { Bilhete, Bloco, Botao, MensagemErro, OpcaoRadio, Tela } from '@acessa-evento/ui';
import { EscolhaDoMotivo } from './EscolhaDoMotivo';
import type { MotivoMeia } from './vocabularioDaInscricao';
import type { DetalheEvento, TipoIngresso } from './modelo';
import { bilheteDoEvento } from '../../shared/evento/bilhete';
import { ehMeia } from './regrasDaInscricao';
import { reaisCurto } from '../../shared/formato';

interface Props {
  readonly topo: TopoDoPasso;
  readonly evento: DetalheEvento;
  readonly tipo: TipoIngresso | null;
  readonly motivo: MotivoMeia | null;
  readonly erro: string | null;
  readonly aoEscolherTipo: (id: string) => void;
  readonly aoEscolherMotivo: (motivo: MotivoMeia) => void;
  readonly aoContinuar: () => void;
}

export function EtapaIngresso({ topo, evento, tipo, motivo, erro, aoEscolherTipo, aoEscolherMotivo, aoContinuar }: Props) {
  return (
    <Tela {...topo} titulo="Qual ingresso?" rodape={<Botao rotulo="Continuar" onPress={aoContinuar} />}>
      <Bilhete {...bilheteDoEvento(evento)} />
      <View accessibilityRole="radiogroup" accessibilityLabel="Tipo de ingresso" >
        <Bloco>{evento.tipos.map((opcao) => (
          <OpcaoRadio key={opcao.id} rotulo={opcao.nome} dica={opcao.descricao} valor={opcao.precoCentavos ? reaisCurto(opcao.precoCentavos) : 'De graça'} marcado={opcao.id === tipo?.id}
            desabilitado={opcao.esgotado} motivo="Esgotado" onPress={() => aoEscolherTipo(opcao.id)} />
        ))}</Bloco>
      </View>
      {ehMeia(tipo) ? <EscolhaDoMotivo motivo={motivo} aoEscolher={aoEscolherMotivo} /> : null}
      <MensagemErro texto={erro} />
    </Tela>
  );
}
