/**
 * Página do evento (protótipo Z2): datas, local, preço e recursos, com a
 * ação de se inscrever. Aberta sem login; a navegação chega por callback.
 */
import { StyleSheet, View } from 'react-native';
import { espaco, raio } from '@acessa-evento/tokens';
import { Avatar, Aviso, Botao, Carregando, Cartao, EstadoTela, Foto, Paragrafo, Secao, Tela, Texto, useTema } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiInscricao } from './api';
import { capaDoEvento } from './modelo';
import type { DetalheEvento } from './modelo';
import { periodo, reais } from '../../shared/formato';
import { CapaDoEvento } from './CapaDoEvento';
import { Dado } from './Dado';
import { SeloTipo } from './SeloTipo';
import { SelosRecursos } from './SelosRecursos';
import { TermosDoEvento } from './TermosDoEvento';

interface PropsEvento {
  readonly slug: string;
  readonly api: ApiInscricao;
  readonly jaInscrito: boolean;
  readonly onInscrever: () => void;
  readonly onVerIngresso: () => void;
  readonly onVoltar: () => void;
  /** No dobrável aberto, a página fica ao lado da lista e o botão do topo diz "Fechar". */
  readonly rotuloVoltar?: string;
  /** Abre o menu de compartilhar do celular com o link do evento (ADR 0047). */
  readonly onCompartilhar?: (evento: DetalheEvento) => void;
}

export function TelaEvento({ slug, api, jaInscrito, onInscrever, onVerIngresso, onVoltar, rotuloVoltar, onCompartilhar }: PropsEvento) {
  const { dados, carregando, erro, recarregar } = useCarga(() => api.evento(slug), [api, slug]);
  if (!dados) {
    return (
      <Tela titulo={carregando ? 'Carregando' : 'Evento indisponível'} voltar={onVoltar} {...(rotuloVoltar ? { rotuloVoltar } : {})}>
        {carregando ? <Carregando rotulo="Carregando o evento" /> : null}
        {erro ? <EstadoTela tipo="erro" titulo="Não deu para abrir o evento" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      </Tela>
    );
  }
  return (
    <PaginaEvento
      evento={dados}
      jaInscrito={jaInscrito}
      onInscrever={onInscrever}
      onVerIngresso={onVerIngresso}
      onVoltar={onVoltar}
      {...(rotuloVoltar ? { rotuloVoltar } : {})}
      {...(onCompartilhar ? { onCompartilhar } : {})}
    />
  );
}

function PaginaEvento({ evento, jaInscrito, onInscrever, onVerIngresso, onVoltar, rotuloVoltar, onCompartilhar }: Omit<PropsEvento, 'slug' | 'api'> & { evento: DetalheEvento }) {
  const { cartela } = useTema();
  const disponiveis = evento.tipos.filter((tipo) => !tipo.esgotado);
  const aPartirDe = disponiveis.length ? Math.min(...disponiveis.map((tipo) => tipo.precoCentavos)) : null;
  const hora = (iso: string) =>
    new Intl.DateTimeFormat('pt-BR', { timeZone: evento.fuso, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const capa = capaDoEvento(evento);
  const acao = jaInscrito
    ? <Botao icone="ingresso" rotulo="Ver meu ingresso" onPress={onVerIngresso} />
    : evento.inscricoesAbertas && disponiveis.length
      ? <Botao rotulo="Inscrever-se" onPress={onInscrever} />
      : null;
  return (
    <Tela titulo={evento.nome} voltar={onVoltar} {...(rotuloVoltar ? { rotuloVoltar } : {})} rodape={acao}>
      {capa ? <Foto uri={capa.uri} descricao={capa.descricao} proporcao={4 / 3} /> : <CapaDoEvento />}
      <Cartao>
        {evento.tipo ? <SeloTipo tipo={evento.tipo} /> : null}
        <Dado icone="agenda">{periodo(evento.inicio, evento.fim)}</Dado>
        <Dado icone="local">{evento.local}</Dado>
        {!jaInscrito && aPartirDe !== null && evento.inscricoesAbertas ? <Dado icone="ingresso">{`Ingressos a partir de ${reais(aPartirDe)}`}</Dado> : null}
      </Cartao>
      {onCompartilhar ? <Botao variante="secundario" icone="compartilhar" rotulo="Compartilhar o evento" onPress={() => onCompartilhar(evento)} /> : null}
      {jaInscrito ? <Aviso tom="sucesso" titulo={`Inscrição confirmada: ${evento.nome}`} /> : null}
      {!jaInscrito && !evento.inscricoesAbertas ? <Aviso titulo="As inscrições estão fechadas." /> : null}
      {!jaInscrito && evento.inscricoesAbertas && !disponiveis.length ? <Aviso tom="aviso" titulo="Os ingressos esgotaram." /> : null}
      {evento.descricao ? <Paragrafo secundario>{evento.descricao}</Paragrafo> : null}
      <TermosDoEvento termos={evento.termos ?? []} />

      <Secao titulo="Acessibilidade oferecida">
        {evento.recursosOferecidos.length
          ? <SelosRecursos recursos={evento.recursosOferecidos} />
          : <Paragrafo secundario>A organização ainda não informou.</Paragrafo>}
      </Secao>

      {evento.destaques.length ? (
        <Secao titulo="Programação">
          {evento.destaques.map((destaque) => (
            <View key={`${destaque.inicio}${destaque.titulo}`} accessible style={[estilos.destaque, { borderLeftColor: cartela.marca }]}>
              <Texto tom="suave">{hora(destaque.inicio)}</Texto>
              <Texto variante="corpoForte">{destaque.titulo}</Texto>
            </View>
          ))}
        </Secao>
      ) : null}

      {evento.organizacao || evento.mesa?.length ? (
        <Secao titulo="Quem organiza">
          {evento.organizacao ? <Dado icone="verificado">{evento.organizacao}</Dado> : null}
          {evento.mesa?.map((pessoa) => (
            <View key={pessoa.nome} accessible accessibilityLabel={pessoa.cargo ? `${pessoa.nome}, ${pessoa.cargo}` : pessoa.nome} style={estilos.pessoa}>
              <Avatar nome={pessoa.nome} tamanho={40} />
              <View style={estilos.flex}>
                <Texto variante="corpoForte">{pessoa.nome}</Texto>
                {pessoa.cargo ? <Texto tom="suave">{pessoa.cargo}</Texto> : null}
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
