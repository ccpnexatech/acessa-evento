/**
 * Descoberta (protótipo Z1 e Z2): lista de eventos com filtro de Libras e
 * página do evento. Abertas sem login; a navegação chega por callback.
 */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import type { NomeIcone } from '@acessa-evento/ui';
import { useTema } from '../../shared/tema/TemaProvider';
import { useCarga } from '../../shared/hooks/useCarga';
import { Tocavel } from '../../shared/ui/Tocavel';
import { Aviso, Botao, Carregando, Cartao, EstadoTela, Icone, Paragrafo, Secao, Selo, Tela, Texto } from '../../shared/ui/componentes';
import { Chip } from '../agenda/componentes';
import type { ApiInscricao } from './api';
import { NOME_RECURSO_EVENTO, periodo, reais } from './modelo';
import type { DetalheEvento, RecursoEvento, ResumoEvento } from './modelo';

function SelosRecursos({ recursos }: { recursos: readonly RecursoEvento[] }) {
  if (!recursos.length) return null;
  return (
    <View accessible accessibilityLabel={`Acessibilidade: ${recursos.map((r) => NOME_RECURSO_EVENTO[r]).join(', ')}`} style={estilos.selos}>
      {recursos.map((r) => <Selo key={r} rotulo={NOME_RECURSO_EVENTO[r]} />)}
    </View>
  );
}

function Dado({ icone, children }: { icone: NomeIcone; children: string }) {
  const { cartela: c } = useTema();
  return (
    <View style={estilos.dado}>
      <Icone nome={icone} tamanho={18} cor={c.textoSuave} />
      <Texto tom="suave" style={estilos.flex}>{children}</Texto>
    </View>
  );
}

function CartaoEvento({ evento: e, onAbrir }: { evento: ResumoEvento; onAbrir: () => void }) {
  const quando = periodo(e.inicio, e.fim);
  return (
    <Tocavel
      accessibilityRole="button"
      accessibilityLabel={`${e.nome}. ${quando}, ${e.local}${e.inscricoesAbertas ? '. Inscrições abertas' : ''}`}
      accessibilityHint="Abre a página do evento"
      onPress={onAbrir}
      style={({ pressed }) => ({ minHeight: tamanho.touchLg, opacity: pressed ? 0.88 : 1 })}
    >
      <Cartao>
        {e.inscricoesAbertas ? <Selo rotulo="Inscrições abertas" tom="sucesso" icone="sucesso" /> : null}
        <Texto variante="titulo">{e.nome}</Texto>
        <Dado icone="agenda">{quando}</Dado>
        <Dado icone="local">{e.local}</Dado>
        <SelosRecursos recursos={e.recursosOferecidos} />
      </Cartao>
    </Tocavel>
  );
}

export function TelaEventos({ api, onAbrir }: { api: ApiInscricao; onAbrir: (slug: string) => void }) {
  const [comLibras, setComLibras] = useState(false);
  const { dados, carregando, erro, recarregar } = useCarga(() => api.eventos(comLibras ? 'libras' : undefined), [api, comLibras]);
  return (
    <Tela titulo="Eventos">
      <View accessibilityLabel="Filtros" style={estilos.filtros}>
        <Chip rotulo="Com Libras" icone="libras" ligado={comLibras} onMudar={setComLibras} />
      </View>
      {carregando ? <Carregando rotulo="Carregando eventos" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      {dados && !carregando && dados.length === 0 ? (
        <EstadoTela tipo="vazio" titulo={comLibras ? 'Nenhum evento com intérprete de Libras por enquanto.' : 'Nenhum evento publicado por enquanto.'} />
      ) : null}
      {!carregando && dados?.map((e) => <CartaoEvento key={e.id} evento={e} onAbrir={() => onAbrir(e.slug)} />)}
    </Tela>
  );
}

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
      <Cartao>
        <Dado icone="agenda">{periodo(e.inicio, e.fim)}</Dado>
        <Dado icone="local">{e.local}</Dado>
        {!jaInscrito && aPartirDe !== null && e.inscricoesAbertas ? <Dado icone="ingresso">{`Ingressos a partir de ${reais(aPartirDe)}`}</Dado> : null}
      </Cartao>
      {jaInscrito ? <Aviso tom="sucesso" titulo={`Inscrição confirmada: ${e.nome}`} /> : null}
      {!jaInscrito && !e.inscricoesAbertas ? <Aviso titulo="As inscrições estão fechadas." /> : null}
      {!jaInscrito && e.inscricoesAbertas && !disponiveis.length ? <Aviso tom="aviso" titulo="Os ingressos esgotaram." /> : null}
      {e.descricao ? <Paragrafo secundario>{e.descricao}</Paragrafo> : null}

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
    </Tela>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco['2'] },
  selos: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco['2'] },
  dado: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'] },
  destaque: { borderLeftWidth: 4, paddingLeft: espaco['3'], paddingVertical: espaco['1'], gap: 2, borderRadius: raio.sm },
});
