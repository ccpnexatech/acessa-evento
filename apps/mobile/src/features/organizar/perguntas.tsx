/** O corpo de cada pergunta de criar um evento. */
import { View } from 'react-native';
import { Bloco, CampoTexto, Chip, OpcaoRadio, Paragrafo, Texto } from '@acessa-evento/ui';
import { FILTROS_RECURSO } from '../../shared/vitrine/vocabulario';
import { mascaraData } from './campos';
import type { PropsPasso } from './MolduraDoPasso';
import type { OrganizacaoMinha } from './modelo';

export const PerguntaDia = ({ rascunho, erros, mudar }: PropsPasso) => (
  <>
    <CampoTexto rotulo="Dia" dica="dia/mês/ano" keyboardType="number-pad" value={rascunho.inicio} onChangeText={(texto) => mudar({ inicio: mascaraData(texto) })} erro={erros.inicio ?? null} />
    <CampoTexto rotulo="Último dia" dica="Só se durar mais de um dia" keyboardType="number-pad" value={rascunho.fim} onChangeText={(texto) => mudar({ fim: mascaraData(texto) })} erro={erros.fim ?? null} />
    <CampoTexto rotulo="Abre às" dica="Ex.: 9h ou 9h30" value={rascunho.abre} onChangeText={(texto) => mudar({ abre: texto })} erro={erros.abre ?? null} maxLength={5} />
    <CampoTexto rotulo="Fecha às" value={rascunho.fecha} onChangeText={(texto) => mudar({ fecha: texto })} erro={erros.fecha ?? null} maxLength={5} />
  </>
);

export function PerguntaLugar({ rascunho, erros, mudar }: PropsPasso) {
  const { recursos } = rascunho;
  return (
    <>
      <CampoTexto rotulo="Lugar" dica="Nome do lugar e cidade" value={rascunho.local} onChangeText={(texto) => mudar({ local: texto })} erro={erros.local ?? null} maxLength={200} />
      <Texto variante="subtitulo" accessibilityRole="header">O que vai ter para todo mundo participar?</Texto>
      <Paragrafo secundario>Marque só o que já está combinado. As pessoas escolhem o evento por isso.</Paragrafo>
      <View accessibilityLabel="Acessibilidade" className="flex-row flex-wrap gap-2">
        {FILTROS_RECURSO.map((filtro) => (
          <Chip key={filtro.valor} rotulo={filtro.rotulo} icone={filtro.icone} ligado={recursos.includes(filtro.valor)}
            onMudar={(ligado) => mudar({ recursos: ligado ? [...recursos, filtro.valor] : recursos.filter((atual) => atual !== filtro.valor) })} />
        ))}
      </View>
    </>
  );
}

export const PerguntaVagas = ({ rascunho, erros, mudar, organizacoes }: PropsPasso & { readonly organizacoes: readonly OrganizacaoMinha[] }) => (
  <>
    <CampoTexto rotulo="Vagas" dica="A entrada é de graça. Dá para mudar depois." keyboardType="number-pad" value={rascunho.vagas} onChangeText={(texto) => mudar({ vagas: texto.replace(/\D/g, '') })} erro={erros.vagas ?? null} maxLength={6} />
    <Texto variante="subtitulo" accessibilityRole="header">Quem organiza?</Texto>
    {organizacoes.length ? (
      <View accessibilityRole="radiogroup" accessibilityLabel="Quem organiza"><Bloco>
        {organizacoes.map((organizacao) => <OpcaoRadio key={organizacao.id} rotulo={organizacao.nome} marcado={rascunho.organizacaoId === organizacao.id} onPress={() => mudar({ organizacaoId: organizacao.id })} />)}
        <OpcaoRadio rotulo="Outro nome" marcado={rascunho.organizacaoId === null} onPress={() => mudar({ organizacaoId: null })} />
      </Bloco></View>
    ) : null}
    {rascunho.organizacaoId === null ? <CampoTexto rotulo="Nome de quem organiza" dica="Você, um coletivo ou uma empresa. Aparece na página do evento." value={rascunho.nomeOrganizacao} onChangeText={(texto) => mudar({ nomeOrganizacao: texto })} erro={erros.nomeOrganizacao ?? null} maxLength={120} /> : null}
  </>
);
