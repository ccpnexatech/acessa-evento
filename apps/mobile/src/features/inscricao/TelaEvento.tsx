/**
 * Página do evento (protótipo Z2): datas, local, preço e recursos, com a
 * ação de se inscrever. Aberta sem login; a navegação chega por callback.
 */
import { StyleSheet, View } from 'react-native';
import { espaco, raio } from '@acessa-evento/tokens';
import { Avatar, Aviso, Botao, Carregando, Cartao, EstadoTela, Paragrafo, Secao, Tela, Texto, useTema } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiInscricao } from './api';
import type { DetalheEvento } from './modelo';
import { periodo, reais } from '../../shared/formato';
import { CapaDoEvento, SelosRecursos, Dado, SeloTipo, TermosDoEvento } from './componentes';

interface PropsEvento {
  readonly slug: string;
  readonly api: ApiInscricao;
  readonly jaInscrito: boolean;
  readonly onInscrever: () => void;
  readonly onVerIngresso: () => void;
  readonly onVoltar: () => void;
}

export function TelaEvento({ slug, api, jaInscrito, onInscrever, onVerIngresso, onVoltar }: PropsEvento) {
  const { dados: e, carregando, erro, recarregar } = useCarga(() => api.evento(slug), [api, slug]);
  if (!e) {
    return (
      <Tela titulo={carregando ? 'Carregando' : 'Evento indisponível'} voltar={onVoltar}>
        {carregando ? <Carregando rotulo="Carregando o evento" /> : null}
        {erro ? <EstadoTela tipo="erro" titulo="Não deu para abrir o evento" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      </Tela>
    );
  }
  return <PaginaEvento evento={e} jaInscrito={jaInscrito} onInscrever={onInscrever} onVerIngresso={onVerIngresso} onVoltar={onVoltar} />;
}

function PaginaEvento({ evento: e, jaInscrito, onInscrever, onVerIngresso, onVoltar }: Omit<PropsEvento, 'slug' | 'api'> & { evento: DetalheEvento }) {
  const { cartela: c } = useTema();
  const disponiveis = e.tipos.filter((t) => !t.esgotado);
  const aPartirDe = disponiveis.length ? Math.min(...disponiveis.map((t) => t.precoCentavos)) : null;
  const hora = (iso: string) =>
    new Intl.DateTimeFormat('pt-BR', { timeZone: e.fuso, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const acao = jaInscrito
    ? <Botao icone="ingresso" rotulo="Ver meu ingresso" onPress={onVerIngresso} />
    : e.inscricoesAbertas && disponiveis.length
      ? <Botao rotulo="Inscrever-se" onPress={onInscrever} />
      : null;
  return (
    <Tela titulo={e.nome} voltar={onVoltar} rodape={acao}>
      <CapaDoEvento />
      <Cartao>
        {e.tipo ? <SeloTipo tipo={e.tipo} /> : null}
        <Dado icone="agenda">{periodo(e.inicio, e.fim)}</Dado>
        <Dado icone="local">{e.local}</Dado>
        {!jaInscrito && aPartirDe !== null && e.inscricoesAbertas ? <Dado icone="ingresso">{`Ingressos a partir de ${reais(aPartirDe)}`}</Dado> : null}
      </Cartao>
      {jaInscrito ? <Aviso tom="sucesso" titulo={`Inscrição confirmada: ${e.nome}`} /> : null}
      {!jaInscrito && !e.inscricoesAbertas ? <Aviso titulo="As inscrições estão fechadas." /> : null}
      {!jaInscrito && e.inscricoesAbertas && !disponiveis.length ? <Aviso tom="aviso" titulo="Os ingressos esgotaram." /> : null}
      {e.descricao ? <Paragrafo secundario>{e.descricao}</Paragrafo> : null}
      <TermosDoEvento termos={e.termos ?? []} />

      <Secao titulo="Acessibilidade oferecida">
        {e.recursosOferecidos.length
          ? <SelosRecursos recursos={e.recursosOferecidos} />
          : <Paragrafo secundario>A organização ainda não informou.</Paragrafo>}
      </Secao>

      {e.destaques.length ? (
        <Secao titulo="Programação">
          {e.destaques.map((d) => (
            <View key={`${d.inicio}${d.titulo}`} accessible style={[estilos.destaque, { borderLeftColor: c.marca }]}>
              <Texto tom="suave">{hora(d.inicio)}</Texto>
              <Texto variante="corpoForte">{d.titulo}</Texto>
            </View>
          ))}
        </Secao>
      ) : null}

      {e.organizacao || e.mesa?.length ? (
        <Secao titulo="Quem organiza">
          {e.organizacao ? <Dado icone="verificado">{e.organizacao}</Dado> : null}
          {e.mesa?.map((p) => (
            <View key={p.nome} accessible accessibilityLabel={p.cargo ? `${p.nome}, ${p.cargo}` : p.nome} style={estilos.pessoa}>
              <Avatar nome={p.nome} tamanho={40} />
              <View style={estilos.flex}>
                <Texto variante="corpoForte">{p.nome}</Texto>
                {p.cargo ? <Texto tom="suave">{p.cargo}</Texto> : null}
              </View>
            </View>
          ))}
        </Secao>
      ) : null}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  pessoa: { flexDirection: 'row', alignItems: 'center', gap: espaco['3'] },
  destaque: { borderLeftWidth: 4, paddingLeft: espaco['3'], paddingVertical: espaco['1'], gap: 2, borderRadius: raio.sm },
});
