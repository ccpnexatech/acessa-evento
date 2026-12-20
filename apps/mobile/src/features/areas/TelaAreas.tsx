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

const tituloDoConvite = (c: Convite): string => (c.parceiro ? `${c.parceiro}, no ${c.evento ?? 'evento'}` : c.evento ?? c.organizacao);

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
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível aceitar o convite.');
    } finally {
      setAceitando(null);
    }
  };
  const d = carga.dados;
  const vazio = d && d.inicio.eventos.length === 0 && d.inicio.convites.length === 0 && d.participacoes.length === 0 && d.credenciais.length === 0;
  return (
    <Tela titulo="Minhas áreas" voltar={onVoltar}>
      {carga.carregando && !d ? <Carregando rotulo="Carregando suas áreas" /> : null}
      <MensagemErro texto={carga.erro ?? erro} />
      {carga.erro ? <Botao variante="secundario" rotulo="Tentar de novo" onPress={carga.recarregar} /> : null}
      {carga.erro ? <Botao variante="texto" icone="credencial" rotulo="Ver credenciais salvas neste celular" onPress={onCredenciais} /> : null}
      {d?.inicio.convites.length ? (
        <Secao titulo="Convites">
          {d.inicio.convites.map((c) => (
            <CartaoDeArea key={c.id} tom="atencao" titulo={`Você foi convidado para a equipe: ${tituloDoConvite(c)}`} linhas={[`Papéis: ${papeisPorExtenso(c.papeis)}.`]}>
              <Botao rotulo={`Aceitar convite de ${tituloDoConvite(c)}`} rotuloCarregando="Aceitando…" carregando={aceitando === c.id} onPress={() => void aceitar(c.id)} />
            </CartaoDeArea>
          ))}
        </Secao>
      ) : null}
      {d?.inicio.eventos.length ? (
        <Secao titulo="Eventos em que você trabalha">
          {d.inicio.eventos.map((e) => (
            <CartaoDeArea key={e.slug} titulo={e.nome} linhas={[periodoCurto(e.inicio, e.fim), `Seus papéis: ${papeisPorExtenso(e.papeis)}.`, e.demonstracao ? 'Evento de demonstração.' : e.publicado ? null : 'Ainda em rascunho.']}>
              <Botao rotulo={`Chegou o dia: ${e.nome}`} onPress={() => onHoje(e.slug, podeLer(e.papeis))} />
              {podeLer(e.papeis) ? <Botao variante="secundario" rotulo={`Usar este celular como leitor: ${e.nome}`} onPress={() => onLeitor(e.slug)} /> : null}
              {onCapa && podeAdministrar(e.papeis) ? <Botao variante="secundario" icone="camera" rotulo={`Foto da capa: ${e.nome}`} onPress={() => onCapa(e.slug)} /> : null}
            </CartaoDeArea>
          ))}
        </Secao>
      ) : null}
      {d?.participacoes.length ? (
        <Secao titulo="Como expositor ou parceiro">
          {d.participacoes.map((p) => (
            <CartaoDeArea key={p.id} titulo={p.parceiro} linhas={[p.evento.nome, p.papel ? `Você é ${papeisPorExtenso([p.papel]).toLowerCase()}.` : null]}>
              <Botao rotulo={`Abrir o espaço de ${p.parceiro}`} onPress={() => onPortal(p.id)} />
            </CartaoDeArea>
          ))}
        </Secao>
      ) : null}
      {d?.credenciais.length ? (
        <Secao titulo="Suas credenciais">
          <Paragrafo>{d.credenciais.length === 1 ? 'Você tem 1 credencial.' : `Você tem ${d.credenciais.length} credenciais.`}</Paragrafo>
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
