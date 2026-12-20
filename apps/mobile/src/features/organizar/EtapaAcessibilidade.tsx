/** Passo 3: recursos que o evento oferece, termos de busca, descrição e foto da capa. */
import { View } from 'react-native';
import { Botao, CampoTexto, Chip, MensagemErro, Paragrafo, Secao } from '@acessa-evento/ui';
import { CamposDaCapa } from './CamposDaCapa';
import { MolduraDoPasso } from './MolduraDoPasso';
import type { PropsPasso } from './MolduraDoPasso';
import { FILTROS_RECURSO } from '../../shared/vitrine/vocabulario';

type Recurso = (typeof FILTROS_RECURSO)[number]['valor'];

export function EtapaAcessibilidade({ rascunho, erros, mudar, onVoltar, onContinuar, enviando, erroEnvio }: PropsPasso & { readonly enviando: boolean; readonly erroEnvio: string | null }) {
  const alternar = (recurso: Recurso, ligado: boolean) => mudar({ recursos: ligado ? [...rascunho.recursos, recurso] : rascunho.recursos.filter((atual) => atual !== recurso) });
  const rodape = <Botao rotulo="Criar evento" rotuloCarregando="Criando o evento" carregando={enviando} onPress={onContinuar} />;
  return (
    <MolduraDoPasso titulo="Acessibilidade e busca" passo={3} onVoltar={onVoltar} rodape={rodape}>
      <Secao titulo="O que o evento vai oferecer">
        <Paragrafo secundario>Quem procura por estes recursos encontra o seu evento. Dá para mudar depois.</Paragrafo>
        <View className="flex-row flex-wrap gap-2">
          {FILTROS_RECURSO.map((filtro) => (
            <Chip key={filtro.valor} rotulo={filtro.rotulo} icone={filtro.icone} ligado={rascunho.recursos.includes(filtro.valor)} onMudar={(ligado) => alternar(filtro.valor, ligado)} />
          ))}
        </View>
      </Secao>
      <CampoTexto rotulo="Termos-chave" dica="Até 8, separados por vírgula. Ex.: forró, xote, pé de serra" value={rascunho.termos} onChangeText={(texto) => mudar({ termos: texto })} autoCapitalize="none" />
      <CampoTexto rotulo="Descrição (opcional)" value={rascunho.descricao} onChangeText={(texto) => mudar({ descricao: texto })} multiline grande maxLength={2000} />
      <Secao titulo="Foto da capa (opcional)">
        <Paragrafo secundario>A foto aparece no cartão e no topo da página do evento. Sem foto, o evento ganha a gravura de bandeirolas na cor dele.</Paragrafo>
        <CamposDaCapa valor={rascunho} erros={erros} onMudar={mudar} />
      </Secao>
      <MensagemErro texto={erroEnvio} />
    </MolduraDoPasso>
  );
}
