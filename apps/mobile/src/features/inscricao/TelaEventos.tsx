/**
 * Explorar (A2 do design): busca por nome, cidade ou termo, categorias,
 * filtros de acessibilidade e cartões com data, categoria e recursos.
 * Aberta sem login; a navegação chega por callback.
 */
import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { Aviso, Botao, Cartao, CampoBusca, Chip, EstadoTela, Paragrafo, Tela, Texto, Titulo } from '@acessa-evento/ui';
import { useAdiado } from '../../shared/hooks/useAdiado';
import { useCarga } from '../../shared/hooks/useCarga';
import { usePuxar } from '../../shared/hooks/usePuxar';
import { combina } from '../../shared/vitrine/interesses';
import type { Interesses } from '../../shared/vitrine/interesses';
import { Xilo } from '../../shared/xilo/Xilo';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { quando } from '../../shared/formato';
import type { ApiInscricao } from './api';
import { eventosComCopia } from './sincronizacao';
import type { Vitrine } from './sincronizacao';
import { FILTROS_RECURSO, TIPOS_EVENTO, buscaValida, situacao, temFiltro } from './modelo';
import type { FiltrosEventos, RecursoEvento, ResumoEvento, TipoEvento } from './modelo';
import { CartaoEvento } from './CartaoEvento';
import type { Ingresso } from './modelo';
import { agruparPorMes } from './agrupamentoPorMes';
import { EsqueletoDaLista } from './EsqueletoDaLista';
import { GrupoDoMes } from './GrupoDoMes';
import { SeusEventos } from './SeusEventos';

const hojeEm = (fuso = 'America/Fortaleza') => new Intl.DateTimeFormat('en-CA', { timeZone: fuso }).format(new Date());

interface Props {
  readonly api: ApiInscricao;
  readonly onAbrir: (slug: string) => void;
  /** CTA para quem organiza: abre "Montar meu evento". */
  readonly onOrganizar?: () => void;
  /** O que a pessoa contou nas boas-vindas: sem filtro, esses eventos vêm primeiro em "Para você". */
  readonly interesses?: Interesses;
  /** Data de hoje (AAAA-MM-DD); os testes fixam. */
  readonly hoje?: string;
  /** Evento aberto ao lado da lista, no dobrável aberto (ADR 0045): o cartão fica marcado. */
  readonly selecionado?: string;
  /** Com o cofre, a lista abre sem internet com a última cópia (ADR 0048). */
  readonly cofre?: Cofre;
  /** Eventos em que a pessoa já tem ingresso: aparecem primeiro, em "Seus eventos". */
  readonly seusEventos?: readonly Ingresso['evento'][];
}

const contagem = (numero: number) => (numero === 1 ? '1 evento' : `${numero} eventos`);

/** O primeiro que está acontecendo ou o próximo com inscrição aberta ganha o cartão grande. */
function escolherDestaque(lista: readonly ResumoEvento[], hoje: string): ResumoEvento | undefined {
  return lista.find((resumoEvento) => situacao(resumoEvento, hoje) === 'agora') ?? lista.find((resumoEvento) => situacao(resumoEvento, hoje) === 'futuro' && resumoEvento.inscricoesAbertas);
}

export function TelaEventos({ api, onAbrir: abrirEvento, onOrganizar, interesses, hoje = hojeEm(), selecionado, cofre, seusEventos = [] }: Props) {
  // O teclado da busca não fica aberto por cima da página do evento.
  const onAbrir = (slug: string) => {
    Keyboard.dismiss();
    abrirEvento(slug);
  };
  const [texto, setTexto] = useState('');
  const [tipo, setTipo] = useState<TipoEvento | undefined>();
  const [recurso, setRecurso] = useState<RecursoEvento | undefined>();
  const busca = useAdiado(texto);
  const filtros: FiltrosEventos = { ...(recurso ? { recurso } : {}), ...(tipo ? { tipo } : {}), ...(buscaValida(busca) ? { busca } : {}) };
  const filtrando = temFiltro(filtros);
  const chave = `${recurso ?? ''}|${tipo ?? ''}|${buscaValida(busca) ?? ''}`;
  const carga = useCarga(
    (): Promise<Vitrine> => (cofre ? eventosComCopia(api, cofre, filtros) : api.eventos(filtros).then((eventos) => ({ eventos, salvaEm: null }))),
    [api, cofre, chave],
  );
  const { carregando, erro, recarregar } = carga;
  const dados = carga.dados?.eventos ?? null;
  const salvaEm = carga.dados?.salvaEm ?? null;
  const puxar = usePuxar(recarregar, carregando);
  const limpar = () => {
    setTexto('');
    setTipo(undefined);
    setRecurso(undefined);
  };
  const destaque = !filtrando && dados ? escolherDestaque(dados, hoje) : undefined;
  const semDestaque = dados?.filter((evento) => evento !== destaque) ?? [];
  const paraVoce = !filtrando && interesses ? semDestaque.filter((evento) => combina(evento, interesses)) : [];
  const resto = semDestaque.filter((evento) => !paraVoce.includes(evento));

  return (
    <Tela titulo="Eventos" sobretitulo="Explorar" {...(dados ? puxar : {})}>
      <Paragrafo secundario>Shows, cursos, feiras e congressos com a acessibilidade dita antes de você chegar.</Paragrafo>
      {!filtrando ? <SeusEventos eventos={seusEventos} aoAbrir={onAbrir} /> : null}
      <CampoBusca
        rotulo="Buscar eventos"
        placeholder="Nome, cidade ou assunto"
        value={texto}
        onChangeText={setTexto}
        autoCorrect={false}
      />

      <View accessibilityLabel="Categorias" style={estilos.faixa}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.linhaChips}>
          {TIPOS_EVENTO.map((opcao) => (
            <Chip key={opcao.valor} rotulo={opcao.rotulo} icone={opcao.icone} ligado={tipo === opcao.valor} onMudar={(ligado) => setTipo(ligado ? opcao.valor : undefined)} />
          ))}
        </ScrollView>
      </View>
      <View accessibilityLabel="Acessibilidade" style={estilos.chips}>
        {FILTROS_RECURSO.map((filtro) => (
          <Chip key={filtro.valor} rotulo={filtro.rotulo} icone={filtro.icone} ligado={recurso === filtro.valor} onMudar={(ligado) => setRecurso(ligado ? filtro.valor : undefined)} />
        ))}
      </View>

      {salvaEm && !erro ? (
        <Aviso tom="aviso" titulo="Sem internet">{`Mostrando a lista salva ${quando(salvaEm, Date.now())}. Para se inscrever, conecte de novo.`}</Aviso>
      ) : null}
      {dados && !erro ? (
        <View style={estilos.resumo}>
          <Texto variante="rotulo" tom="suave" accessibilityLiveRegion="polite">{carregando ? 'Procurando…' : contagem(dados.length)}</Texto>
          {filtrando ? <Botao variante="texto" icone="fechar" rotulo="Limpar filtros" onPress={limpar} /> : null}
        </View>
      ) : null}

      {carregando && !dados ? <EsqueletoDaLista /> : null}
      {erro ? (
        <EstadoTela
          tipo="erro"
          titulo="Não deu para carregar"
          texto={erro}
          rotuloAcao="Tentar de novo"
          onAcao={recarregar}
          ilustracao={<Xilo nome="semInternet" largura={120} />}
        />
      ) : null}
      {dados && !erro && dados.length === 0 ? (
        <EstadoTela
          tipo="vazio"
          titulo={filtrando ? 'Nenhum evento com esses filtros.' : 'Nenhum evento publicado por enquanto.'}
          texto={filtrando ? 'Tire um filtro ou busque por outra palavra.' : 'Volte daqui a pouco: eventos novos aparecem aqui.'}
          {...(filtrando ? { rotuloAcao: 'Limpar filtros', onAcao: limpar } : {})}
          ilustracao={<Xilo nome="nadaPorAqui" largura={120} />}
        />
      ) : null}

      {!erro && destaque ? (
        <View style={estilos.bloco}>
          <Titulo nivel="secao">Em destaque</Titulo>
          <CartaoEvento evento={destaque} hoje={hoje} destaque selecionado={selecionado === destaque.slug} onAbrir={() => onAbrir(destaque.slug)} />
        </View>
      ) : null}
      {!erro && paraVoce.length ? (
        <View style={estilos.bloco}>
          <Titulo nivel="secao">Para você</Titulo>
          <Texto tom="suave">Pelo que você contou nas boas-vindas.</Texto>
          {paraVoce.map((sugerido) => <CartaoEvento key={sugerido.id} evento={sugerido} hoje={hoje} selecionado={selecionado === sugerido.slug} onAbrir={() => onAbrir(sugerido.slug)} />)}
        </View>
      ) : null}
      {!erro && resto.length ? (
        <View className="gap-8">
          {destaque || paraVoce.length ? <Titulo nivel="secao">Mais eventos</Titulo> : null}
          {agruparPorMes(resto).map((grupo) => <GrupoDoMes key={grupo.chave} grupo={grupo} hoje={hoje} selecionado={selecionado} aoAbrir={onAbrir} />)}
        </View>
      ) : null}

      {onOrganizar ? (
        <Cartao>
          <Xilo nome="faixaBandeirolas" largura="cheia" maxima={280} decorativa />
          <Titulo nivel="cartao">Vai organizar um evento?</Titulo>
          <Paragrafo secundario>Monte o seu em poucos passos, com inscrição, ingresso que funciona sem internet e acessibilidade desde o começo.</Paragrafo>
          <Botao variante="secundario" icone="organizar" rotulo="Montar meu evento" onPress={onOrganizar} />
        </Cartao>
      ) : null}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  faixa: { marginHorizontal: -espaco['4'] },
  linhaChips: { gap: espaco['2'], paddingHorizontal: espaco['4'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco['2'] },
  resumo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  bloco: { gap: espaco['3'] },
});
