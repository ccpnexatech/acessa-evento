/**
 * Passos de "Montar meu evento" (G1 do design). Cada passo diz o que falta em
 * texto, campo a campo, e só deixa seguir quando está completo.
 */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { Aviso, Botao, CampoTexto, Chip, Foto, MensagemErro, OpcaoRadio, Paragrafo, Secao, Tela, Texto } from '@acessa-evento/ui';
import { FILTROS_RECURSO, NOME_TIPO_EVENTO, TIPOS_EVENTO } from '../../shared/vitrine/vocabulario';
import { Xilo } from '../../shared/xilo/Xilo';
import { errosDaCapa, mascaraData } from './modelo';
import type { Erros, OrganizacaoMinha, RascunhoEvento } from './modelo';

interface PropsPasso {
  readonly rascunho: RascunhoEvento;
  readonly erros: Erros;
  readonly mudar: (r: Partial<RascunhoEvento>) => void;
  readonly onVoltar: () => void;
  readonly onContinuar: () => void;
}

function Moldura({ titulo, passo, onVoltar, rodape, children }: { titulo: string; passo: number; onVoltar: () => void; rodape: ReactNode; children: ReactNode }) {
  return (
    <Tela titulo={titulo} sobretitulo={`Montar meu evento, passo ${passo} de 3`} largura="formulario" voltar={onVoltar} rodape={rodape}>
      {children}
    </Tela>
  );
}

export function EtapaOrganizacao({ rascunho: r, erros, mudar, onVoltar, onContinuar, organizacoes }: PropsPasso & { organizacoes: readonly OrganizacaoMinha[] }) {
  return (
    <Moldura titulo="Quem organiza" passo={1} onVoltar={onVoltar} rodape={<Botao rotulo="Continuar" onPress={onContinuar} />}>
      <Paragrafo secundario>É o nome que o público vê na página do evento, em "Quem organiza".</Paragrafo>
      {organizacoes.length ? (
        <View accessibilityRole="radiogroup" accessibilityLabel="Organização" style={estilos.grupo}>
          {organizacoes.map((o) => (
            <OpcaoRadio key={o.id} rotulo={o.nome} marcado={r.organizacaoId === o.id} onPress={() => mudar({ organizacaoId: o.id })} />
          ))}
          <OpcaoRadio rotulo="Uma organização nova" marcado={r.organizacaoId === null} onPress={() => mudar({ organizacaoId: null })} />
        </View>
      ) : null}
      {r.organizacaoId === null ? (
        <CampoTexto
          rotulo="Nome da organização"
          dica="Coletivo, empresa, associação ou o seu nome"
          value={r.nomeOrganizacao}
          onChangeText={(v) => mudar({ nomeOrganizacao: v })}
          erro={erros.nomeOrganizacao ?? null}
          maxLength={120}
        />
      ) : null}
    </Moldura>
  );
}

export function EtapaEvento({ rascunho: r, erros, mudar, onVoltar, onContinuar }: PropsPasso) {
  return (
    <Moldura titulo="O evento" passo={2} onVoltar={onVoltar} rodape={<Botao rotulo="Continuar" onPress={onContinuar} />}>
      <CampoTexto rotulo="Nome do evento" value={r.nome} onChangeText={(v) => mudar({ nome: v })} erro={erros.nome ?? null} maxLength={120} />
      <Secao titulo="Categoria">
        <View accessibilityLabel="Categoria" style={estilos.chips}>
          {TIPOS_EVENTO.map((t) => (
            <Chip key={t.valor} rotulo={NOME_TIPO_EVENTO[t.valor]} icone={t.icone} ligado={r.tipo === t.valor} onMudar={(l) => mudar({ tipo: l ? t.valor : null })} />
          ))}
        </View>
        <MensagemErro texto={erros.tipo ?? null} />
      </Secao>
      <View style={estilos.datas}>
        <View style={estilos.flex}>
          <CampoTexto rotulo="Primeiro dia" dica="dia/mês/ano" keyboardType="number-pad" value={r.inicio} onChangeText={(v) => mudar({ inicio: mascaraData(v) })} erro={erros.inicio ?? null} />
        </View>
        <View style={estilos.flex}>
          <CampoTexto rotulo="Último dia" dica="dia/mês/ano" keyboardType="number-pad" value={r.fim} onChangeText={(v) => mudar({ fim: mascaraData(v) })} erro={erros.fim ?? null} />
        </View>
      </View>
      <CampoTexto rotulo="Cidade ou local" value={r.local} onChangeText={(v) => mudar({ local: v })} erro={erros.local ?? null} maxLength={200} />
    </Moldura>
  );
}

export function EtapaAcessibilidade({ rascunho: r, erros, mudar, onVoltar, onContinuar, enviando, erroEnvio }: PropsPasso & { enviando: boolean; erroEnvio: string | null }) {
  const alternar = (v: (typeof FILTROS_RECURSO)[number]['valor'], ligado: boolean) =>
    mudar({ recursos: ligado ? [...r.recursos, v] : r.recursos.filter((x) => x !== v) });
  return (
    <Moldura
      titulo="Acessibilidade e busca"
      passo={3}
      onVoltar={onVoltar}
      rodape={<Botao rotulo="Criar evento" rotuloCarregando="Criando o evento" carregando={enviando} onPress={onContinuar} />}
    >
      <Secao titulo="O que o evento vai oferecer">
        <Paragrafo secundario>Quem procura por estes recursos encontra o seu evento. Dá para mudar depois.</Paragrafo>
        <View style={estilos.chips}>
          {FILTROS_RECURSO.map((f) => (
            <Chip key={f.valor} rotulo={f.rotulo} icone={f.icone} ligado={r.recursos.includes(f.valor)} onMudar={(l) => alternar(f.valor, l)} />
          ))}
        </View>
      </Secao>
      <CampoTexto
        rotulo="Termos-chave"
        dica="Até 8, separados por vírgula. Ex.: forró, xote, pé de serra"
        value={r.termos}
        onChangeText={(v) => mudar({ termos: v })}
        autoCapitalize="none"
      />
      <CampoTexto rotulo="Descrição (opcional)" value={r.descricao} onChangeText={(v) => mudar({ descricao: v })} multiline grande maxLength={2000} />
      <Secao titulo="Foto da capa (opcional)">
        <Paragrafo secundario>A foto aparece no cartão e no topo da página do evento. Sem foto, o evento ganha a gravura de bandeirolas na cor dele.</Paragrafo>
        <CampoTexto
          rotulo="Endereço da foto"
          dica="Comece com https://. Use uma foto que você pode publicar."
          value={r.capaUrl}
          onChangeText={(v) => mudar({ capaUrl: v })}
          erro={erros.capaUrl ?? null}
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={300}
        />
        <CampoTexto
          rotulo="O que a foto mostra"
          dica="Quem não enxerga ouve este texto. Ex.: banda de forró no palco, com o público dançando"
          value={r.capaDescricao}
          onChangeText={(v) => mudar({ capaDescricao: v })}
          erro={erros.capaDescricao ?? null}
          maxLength={200}
        />
        {r.capaUrl.trim() && !Object.keys(errosDaCapa(r)).length ? <Foto uri={r.capaUrl.trim()} descricao={r.capaDescricao.trim()} /> : null}
      </Secao>
      <MensagemErro texto={erroEnvio} />
    </Moldura>
  );
}

export function EtapaCriado({ nome, onAbrirPainel, onConcluir }: { nome: string; onAbrirPainel: () => void; onConcluir: () => void }) {
  return (
    <Tela
      titulo="Evento criado"
      rodape={(
        <>
          <Botao rotulo="Abrir o painel do evento" icone="seguir" onPress={onAbrirPainel} />
          <Botao variante="texto" rotulo="Agora não" onPress={onConcluir} />
        </>
      )}
    >
      <View style={estilos.cena}><Xilo nome="tudoPronto" largura={180} /></View>
      <Texto variante="titulo">{nome}</Texto>
      <Aviso titulo="Está em rascunho: só a sua equipe vê.">
        <Texto>Quando quiser, cadastre os ingressos, a programação e a equipe, e publique. Até lá, ninguém se inscreve.</Texto>
      </Aviso>
    </Tela>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  cena: { alignItems: 'center' },
  grupo: { gap: espaco['2'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco['2'] },
  datas: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco['3'] },
});
