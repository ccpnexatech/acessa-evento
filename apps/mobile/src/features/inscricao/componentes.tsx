/**
 * Peças só da inscrição, montadas com o kit.
 */
import { StyleSheet, View } from 'react-native';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import { Cartao, EstadoTela, Foto, Icone, LARGURA_FORMULARIO, Selo, Texto, Tocavel, useTema } from '@acessa-evento/ui';
import type { NomeIcone } from '@acessa-evento/ui';
import { periodo, periodoCurto } from '../../shared/formato';
import { Xilo } from '../../shared/xilo/Xilo';
import { FILTROS_RECURSO, NOME_RECURSO_EVENTO, NOME_TIPO_EVENTO, TIPOS_EVENTO, capaDoEvento, iconeDoTipo, situacao } from './modelo';
import type { RecursoEvento, ResumoEvento, TipoEvento } from './modelo';

export function SelosRecursos({ recursos }: { recursos: readonly RecursoEvento[] }) {
  if (!recursos.length) return null;
  return (
    <View accessible accessibilityLabel={`Acessibilidade: ${recursos.map((recurso) => NOME_RECURSO_EVENTO[recurso]).join(', ')}`} style={estilos.selos}>
      {recursos.map((recurso) => <Selo key={recurso} rotulo={NOME_RECURSO_EVENTO[recurso]} />)}
    </View>
  );
}

export function Dado({ icone, children }: { icone: NomeIcone; children: string }) {
  const { cartela } = useTema();
  return (
    <View style={estilos.dado}>
      <Icone nome={icone} tamanho={18} cor={cartela.textoSuave} />
      <Texto tom="suave" style={estilos.flex}>{children}</Texto>
    </View>
  );
}

/** Cada categoria tem uma das 5 tintas da cartela: o selo muda de cor e sempre leva o nome e o ícone. */
const tintaDoTipo = (tipo: TipoEvento): 1 | 2 | 3 | 4 | 5 =>
  ((TIPOS_EVENTO.findIndex((opcao) => opcao.valor === tipo) % 5) + 1) as 1 | 2 | 3 | 4 | 5;

export function SeloTipo({ tipo }: { tipo: TipoEvento }) {
  return <Selo rotulo={NOME_TIPO_EVENTO[tipo]} icone={iconeDoTipo(tipo)} tom={tintaDoTipo(tipo)} />;
}

const mes = (data: string) =>
  new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' }).format(new Date(`${data}T12:00:00Z`)).replace('.', '');

/** Dia e mês grandes, como num calendário de parede. O leitor de tela ouve o período do cartão. */
function Folhinha({ inicio }: { inicio: string }) {
  const { cartela } = useTema();
  return (
    <View style={[estilos.folhinha, { backgroundColor: cartela.marcaSuave }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Texto variante="tituloGrande" style={{ color: cartela.sobreMarcaSuave }}>{String(Number(inicio.slice(8, 10)))}</Texto>
      <Texto variante="rotulo" style={{ color: cartela.sobreMarcaSuave }}>{mes(inicio).toUpperCase()}</Texto>
    </View>
  );
}

export function TermosDoEvento({ termos }: { termos: readonly string[] }) {
  if (!termos.length) return null;
  return (
    <View style={estilos.dado}>
      <Icone nome="termo" tamanho={16} />
      <Texto variante="legenda" tom="suave" style={estilos.flex}>{termos.join(' · ')}</Texto>
    </View>
  );
}

/** Rótulo do cartão para o leitor de tela: começa pelo nome (o E2E acha o cartão assim). */
export function rotuloDoCartao(resumoEvento: ResumoEvento, hoje: string): string {
  const partes = [resumoEvento.nome, periodo(resumoEvento.inicio, resumoEvento.fim), resumoEvento.local];
  if (resumoEvento.tipo) partes.push(NOME_TIPO_EVENTO[resumoEvento.tipo]);
  const momento = situacao(resumoEvento, hoje);
  if (momento === 'agora') partes.push('Acontecendo agora');
  if (momento === 'encerrado') partes.push('Encerrado');
  else if (resumoEvento.inscricoesAbertas) partes.push('Inscrições abertas');
  if (resumoEvento.recursosOferecidos.length) partes.push(`Acessibilidade: ${resumoEvento.recursosOferecidos.map((recurso) => NOME_RECURSO_EVENTO[recurso]).join(', ')}`);
  return partes.join('. ');
}

/** Recursos de acessibilidade do cartão como ícones: o nome de cada um está no rótulo do cartão e na página do evento. */
function IconesDeAcesso({ recursos }: { recursos: readonly RecursoEvento[] }) {
  const { cartela } = useTema();
  if (!recursos.length) return null;
  return (
    <View style={estilos.icones}>
      {FILTROS_RECURSO.filter((filtro) => recursos.includes(filtro.valor)).map((opcao) => (
        <View key={opcao.valor} style={[estilos.icone, { backgroundColor: cartela.superficieSuave }]}>
          <Icone nome={opcao.icone} tamanho={18} cor={cartela.marcaForte} />
        </View>
      ))}
    </View>
  );
}

/**
 * Cartão do evento (estudo de impacto visual, fase 2): capa no topo quando há
 * foto, folhinha grande e no máximo três informações (nome, quando e onde).
 * Categoria e situação viram selos; a acessibilidade vira uma fileira de
 * ícones. Os termos-chave ficam na página do evento.
 */
export function CartaoEvento({ evento, hoje, destaque = false, selecionado = false, onAbrir }: {
  evento: ResumoEvento; hoje: string; destaque?: boolean; selecionado?: boolean; onAbrir: () => void;
}) {
  const momento = situacao(evento, hoje);
  const capa = capaDoEvento(evento);
  return (
    <Tocavel
      accessibilityRole="button"
      accessibilityLabel={rotuloDoCartao(evento, hoje)}
      accessibilityHint="Abre a página do evento"
      accessibilityState={{ selected: selecionado }}
      onPress={onAbrir}
      style={{ minHeight: tamanho.touchLg, opacity: momento === 'encerrado' ? 0.72 : 1 }}
    >
      <Cartao destaque={destaque || selecionado}>
        <View style={estilos.pilha} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {capa ? <Foto uri={capa.uri} descricao={capa.descricao} proporcao={destaque ? 4 / 3 : 16 / 9} /> : destaque ? <CapaDoEvento /> : null}
          <View style={estilos.cartao}>
            <Folhinha inicio={evento.inicio} />
            <View style={estilos.corpo}>
              <View style={estilos.selos}>
                {evento.tipo ? <SeloTipo tipo={evento.tipo} /> : null}
                {momento === 'agora' ? <Selo rotulo="Acontecendo agora" tom="vivo" icone="hora" /> : null}
                {momento === 'encerrado' ? <Selo rotulo="Encerrado" tom="neutro" /> : null}
                {momento === 'futuro' && evento.inscricoesAbertas ? <Selo rotulo="Inscrições abertas" tom="sucesso" icone="sucesso" /> : null}
              </View>
              <Texto variante={destaque ? 'tituloGrande' : 'titulo'}>{evento.nome}</Texto>
              <Dado icone="agenda">{periodoCurto(evento.inicio, evento.fim)}</Dado>
              <Dado icone="local">{evento.local}</Dado>
            </View>
          </View>
          <IconesDeAcesso recursos={evento.recursosOferecidos} />
        </View>
      </Cartao>
    </Tocavel>
  );
}

/** Coluna da direita no dobrável aberto, enquanto nenhum evento foi escolhido. */
export function PainelSemEvento() {
  const { cartela } = useTema();
  return (
    <View style={[estilos.painel, { backgroundColor: cartela.fundo }]}>
      <EstadoTela
        tipo="vazio"
        titulo="Escolha um evento"
        texto="Toque num evento da lista para ver datas, local e acessibilidade aqui, sem sair da lista."
        ilustracao={<Xilo nome="faixaBandeirolas" largura="cheia" maxima={LARGURA_FORMULARIO} decorativa />}
      />
    </View>
  );
}

/**
 * Topo da página do evento: campo na cor clara da chave do evento com a
 * gravura de bandeirolas na cor da marca. Cada evento fica com cara própria
 * sem cor solta (estudo de impacto visual, fase 1). É só decoração: o leitor
 * de tela pula direto para o título.
 */
export function CapaDoEvento() {
  const { cartela } = useTema();
  return (
    <View style={[estilos.capa, { backgroundColor: cartela.marcaClara }]} testID="capa-do-evento">
      <Xilo nome="faixaBandeirolas" largura="cheia" decorativa />
    </View>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  capa: { borderRadius: raio.lg, paddingVertical: espaco['6'], paddingHorizontal: espaco['4'], alignItems: 'center' },
  pilha: { gap: espaco['3'] },
  painel: { flex: 1, justifyContent: 'center', padding: espaco['6'] },
  icones: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco['2'] },
  icone: { width: 32, height: 32, borderRadius: raio.pill, alignItems: 'center', justifyContent: 'center' },
  selos: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco['2'] },
  dado: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'] },
  cartao: { flexDirection: 'row', gap: espaco['3'] },
  corpo: { flex: 1, gap: espaco['2'] },
  folhinha: { width: 64, minHeight: 72, alignItems: 'center', justifyContent: 'center', paddingVertical: espaco['2'], borderRadius: raio.md, alignSelf: 'flex-start' },
});
