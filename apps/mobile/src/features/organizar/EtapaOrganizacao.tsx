/** Passo 1: quem organiza, entre as organizações da pessoa ou uma nova. */
import { View } from 'react-native';
import { Botao, CampoTexto, OpcaoRadio, Paragrafo } from '@acessa-evento/ui';
import { MolduraDoPasso } from './MolduraDoPasso';
import type { PropsPasso } from './MolduraDoPasso';
import type { OrganizacaoMinha } from './modelo';

export function EtapaOrganizacao({ rascunho, erros, mudar, onVoltar, onContinuar, organizacoes }: PropsPasso & { readonly organizacoes: readonly OrganizacaoMinha[] }) {
  return (
    <MolduraDoPasso titulo="Quem organiza" passo={1} onVoltar={onVoltar} rodape={<Botao rotulo="Continuar" onPress={onContinuar} />}>
      <Paragrafo secundario>É o nome que o público vê na página do evento, em "Quem organiza".</Paragrafo>
      {organizacoes.length ? (
        <View accessibilityRole="radiogroup" accessibilityLabel="Organização" className="gap-2">
          {organizacoes.map((organizacao) => (
            <OpcaoRadio key={organizacao.id} rotulo={organizacao.nome} marcado={rascunho.organizacaoId === organizacao.id} onPress={() => mudar({ organizacaoId: organizacao.id })} />
          ))}
          <OpcaoRadio rotulo="Uma organização nova" marcado={rascunho.organizacaoId === null} onPress={() => mudar({ organizacaoId: null })} />
        </View>
      ) : null}
      {rascunho.organizacaoId === null ? (
        <CampoTexto rotulo="Nome da organização" dica="Coletivo, empresa, associação ou o seu nome" value={rascunho.nomeOrganizacao}
          onChangeText={(texto) => mudar({ nomeOrganizacao: texto })} erro={erros.nomeOrganizacao ?? null} maxLength={120} />
      ) : null}
    </MolduraDoPasso>
  );
}
