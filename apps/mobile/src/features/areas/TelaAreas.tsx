/**
 * Troca de visão por papel: a mesma pessoa pode ser congressista, equipe,
 * organizadora e expositora. "Minhas áreas" mostra só o que ela tem, com o que
 * fazer em cada uma.
 */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useCarga } from '../../shared/hooks/useCarga';
import { Botao, Carregando, MensagemErro, Paragrafo, Secao, Tela } from '@acessa-evento/ui';
import { CartaoDeArea } from './componentes';
import { Xilo } from '../../shared/xilo/Xilo';
import type { ApiAreas } from './api';
import { periodoCurto } from '../../shared/formato';
import { papeisPorExtenso, podeAdministrar, podeLer } from './modelo';
import type { Convite } from './modelo';

const tituloDoConvite = (convite: Convite): string => (convite.parceiro ? `${convite.parceiro}, no ${convite.evento ?? 'evento'}` : convite.evento ?? convite.organizacao);

interface PropsAreas {
  readonly api: ApiAreas;
  /** `leitor`: o papel da pessoa permite usar o celular como leitor (relatório F5). */
  readonly onHoje: (slug: string, leitor: boolean) => void;
  readonly onLeitor: (slug: string) => void;
  readonly onPortal: (id: string) => void;
  readonly onCredenciais: () => void;
  /** Foto da capa, para quem administra o evento (ADR 0048). */
  readonly onCapa?: (slug: string) => void;
  readonly onVoltar: () => void;
}

export function TelaAreas({ api, onHoje, onLeitor, onPortal, onCredenciais, onCapa, onVoltar }: PropsAreas) {
  const carga = useCarga(async () => {
    const [inicio, participacoes, credenciais] = await Promise.all([api.inicio(), api.participacoes(), api.credenciais()]);
    return { inicio, participacoes, credenciais };
  }, [api]);
  const [erro, setErro] = useState<string | null>(null);
  const [aceitando, setAceitando] = useState<string | null>(null);
  const aceitar = async (id: string) => {
    setAceitando(id);
    setErro(null);
    try {
      await api.aceitarConvite(id);
      carga.recarregar();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível aceitar o convite.');
    } finally {
      setAceitando(null);
    }
  };
  const areas = carga.dados;
  const vazio = areas && areas.inicio.eventos.length === 0 && areas.inicio.convites.length === 0 && areas.participacoes.length === 0 && areas.credenciais.length === 0;
  return (
    <Tela titulo="Minhas áreas" voltar={onVoltar}>
      {carga.carregando && !areas ? <Carregando rotulo="Carregando suas áreas" /> : null}
      <MensagemErro texto={carga.erro ?? erro} />
      {carga.erro ? <Botao variante="secundario" rotulo="Tentar de novo" onPress={carga.recarregar} /> : null}
      {carga.erro ? <Botao variante="texto" icone="credencial" rotulo="Ver credenciais salvas neste celular" onPress={onCredenciais} /> : null}
      {areas?.inicio.convites.length ? (
        <Secao titulo="Convites">
          {areas.inicio.convites.map((convite) => (
            <CartaoDeArea key={convite.id} tom="atencao" titulo={`Você foi convidado para a equipe: ${tituloDoConvite(convite)}`} linhas={[`Papéis: ${papeisPorExtenso(convite.papeis)}.`]}>
              <Botao rotulo={`Aceitar convite de ${tituloDoConvite(convite)}`} rotuloCarregando="Aceitando…" carregando={aceitando === convite.id} onPress={() => void aceitar(convite.id)} />
            </CartaoDeArea>
          ))}
        </Secao>
      ) : null}
      {areas?.inicio.eventos.length ? (
        <Secao titulo="Eventos em que você trabalha">
          {areas.inicio.eventos.map((evento) => (
            <CartaoDeArea key={evento.slug} titulo={evento.nome} linhas={[periodoCurto(evento.inicio, evento.fim), `Seus papéis: ${papeisPorExtenso(evento.papeis)}.`, evento.demonstracao ? 'Evento de demonstração.' : evento.publicado ? null : 'Ainda em rascunho.']}>
              <Botao rotulo={`Chegou o dia: ${evento.nome}`} onPress={() => onHoje(evento.slug, podeLer(evento.papeis))} />
              {podeLer(evento.papeis) ? <Botao variante="secundario" rotulo={`Usar este celular como leitor: ${evento.nome}`} onPress={() => onLeitor(evento.slug)} /> : null}
              {onCapa && podeAdministrar(evento.papeis) ? <Botao variante="secundario" icone="camera" rotulo={`Foto da capa: ${evento.nome}`} onPress={() => onCapa(evento.slug)} /> : null}
            </CartaoDeArea>
          ))}
        </Secao>
      ) : null}
      {areas?.participacoes.length ? (
        <Secao titulo="Como expositor ou parceiro">
          {areas.participacoes.map((participacao) => (
            <CartaoDeArea key={participacao.id} titulo={participacao.parceiro} linhas={[participacao.evento.nome, participacao.papel ? `Você é ${papeisPorExtenso([participacao.papel]).toLowerCase()}.` : null]}>
              <Botao rotulo={`Abrir o espaço de ${participacao.parceiro}`} onPress={() => onPortal(participacao.id)} />
            </CartaoDeArea>
          ))}
        </Secao>
      ) : null}
      {areas?.credenciais.length ? (
        <Secao titulo="Suas credenciais">
          <Paragrafo>{areas.credenciais.length === 1 ? 'Você tem 1 credencial.' : `Você tem ${areas.credenciais.length} credenciais.`}</Paragrafo>
          <Botao variante="secundario" rotulo="Ver credenciais e QR" onPress={onCredenciais} />
        </Secao>
      ) : null}
      {vazio ? <View style={estilos.qr}><Xilo nome="nadaPorAqui" largura={200} decorativa /></View> : null}
      {vazio ? (
        <Paragrafo>Você ainda não faz parte da equipe de nenhum evento. Quando alguém convidar o seu e-mail, o convite aparece aqui.</Paragrafo>
      ) : null}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  qr: { alignItems: 'center', paddingVertical: espaco['2'] },
});
