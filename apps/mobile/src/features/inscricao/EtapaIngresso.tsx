/** Passo 1: o tipo de ingresso e, se for meia, o motivo. */
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Botao, MensagemErro, OpcaoRadio, Tela } from '@acessa-evento/ui';
import { EscolhaDoMotivo } from './EscolhaDoMotivo';
import type { MotivoMeia } from './vocabularioDaInscricao';
import type { TipoIngresso } from './modelo';
import { ehMeia } from './regrasDaInscricao';
import { reais } from '../../shared/formato';

interface Props {
  readonly cabecalho: ReactNode;
  readonly tipos: readonly TipoIngresso[];
  readonly tipo: TipoIngresso | null;
  readonly motivo: MotivoMeia | null;
  readonly erro: string | null;
  readonly aoEscolherTipo: (id: string) => void;
  readonly aoEscolherMotivo: (motivo: MotivoMeia) => void;
  readonly aoContinuar: () => void;
}

export function EtapaIngresso({ cabecalho, tipos, tipo, motivo, erro, aoEscolherTipo, aoEscolherMotivo, aoContinuar }: Props) {
  return (
    <Tela titulo="Escolha o ingresso" rodape={<Botao rotulo="Continuar" onPress={aoContinuar} />}>
      {cabecalho}
      <MensagemErro texto={erro} />
      <View accessibilityRole="radiogroup" accessibilityLabel="Tipo de ingresso" className="gap-2">
        {tipos.map((opcao) => (
          <OpcaoRadio key={opcao.id} rotulo={opcao.nome} dica={opcao.descricao} valor={opcao.precoCentavos ? reais(opcao.precoCentavos) : 'De graça'} marcado={opcao.id === tipo?.id}
            desabilitado={opcao.esgotado} motivo="Esgotado" onPress={() => aoEscolherTipo(opcao.id)} />
        ))}
      </View>
      {ehMeia(tipo) ? <EscolhaDoMotivo motivo={motivo} aoEscolher={aoEscolherMotivo} /> : null}
    </Tela>
  );
}
