/** Passo 1: o tipo de ingresso. */
import type { TopoDoPasso } from './topoDoPasso';
import { View } from 'react-native';
import { Bilhete, Bloco, Botao, MensagemErro, OpcaoRadio, Tela } from '@acessa-evento/ui';
import type { DetalheEvento, TipoIngresso } from './modelo';
import { bilheteDoEvento } from '../../shared/evento/bilhete';
import { reaisCurto } from '../../shared/formato';

interface Props {
  readonly topo: TopoDoPasso;
  readonly evento: DetalheEvento;
  readonly tipo: TipoIngresso | null;
  readonly erro: string | null;
  readonly aoEscolherTipo: (id: string) => void;
  readonly aoContinuar: () => void;
}

export function EtapaIngresso({ topo, evento, tipo, erro, aoEscolherTipo, aoContinuar }: Props) {
  return (
    <Tela {...topo} titulo="Qual ingresso?" rodape={<Botao rotulo="Continuar" onPress={aoContinuar} />}>
      <Bilhete {...bilheteDoEvento(evento)} />
      <View accessibilityRole="radiogroup" accessibilityLabel="Tipo de ingresso" >
        <Bloco>{evento.tipos.map((opcao) => (
          <OpcaoRadio key={opcao.id} rotulo={opcao.nome} dica={opcao.descricao} valor={opcao.precoCentavos ? reaisCurto(opcao.precoCentavos) : 'De graça'} marcado={opcao.id === tipo?.id}
            desabilitado={opcao.esgotado} motivo="Esgotado" onPress={() => aoEscolherTipo(opcao.id)} />
        ))}</Bloco>
      </View>
      <MensagemErro texto={erro} />
    </Tela>
  );
}
