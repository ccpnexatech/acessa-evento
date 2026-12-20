/**
 * Telas da agenda e do detalhe. Recebem a navegação por callback,
 * para serem testadas sem o roteador.
 */
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { espaco, raio } from '@acessa-evento/tokens';
import { useTema } from '../../shared/tema/TemaProvider';
import { Avatar, Botao, CampoBusca, Carregando, Cartao, EstadoTela, Icone, MensagemErro, Secao, Tela, Texto } from '../../shared/ui/componentes';
import type { NomeIcone } from '@acessa-evento/ui';
import { useAgenda } from './ProvedorAgenda';
import { AbasDias, AvisoConexao, BotaoFavorito, CartaoAtividade, Chip, Selos } from './componentes';
import { NOME_RECURSO, diaInicial, diaLocal, dias as calcularDias, filtrar, hora, secoes } from './modelo';
import type { Recurso } from './modelo';

const RECURSOS: readonly Recurso[] = ['libras', 'legenda', 'audiodescricao'];
const ICONE_RECURSO: Readonly<Record<Recurso, NomeIcone>> = { libras: 'libras', legenda: 'legenda', audiodescricao: 'audio' };

interface PropsAgenda {
  readonly onAbrir: (atividadeId: string) => void;
  readonly agora?: () => Date;
  /** Conteúdo acima dos filtros, como o atalho do ingresso. */
  readonly topo?: ReactNode;
}

export function TelaAgenda({ onAbrir, agora = () => new Date(), topo }: PropsAgenda) {
  const { agenda, carregando, conexao, erro, favoritas, pendentes, alternarFavorita, atualizar } = useAgenda();
  const fuso = agenda?.evento.fuso ?? 'America/Fortaleza';
  const listaDias = useMemo(() => calcularDias(agenda?.atividades ?? [], fuso), [agenda, fuso]);
  const [dia, setDia] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [soFavoritas, setSoFavoritas] = useState(false);
  const diaAtivo = dia ?? diaInicial(listaDias, agora(), fuso);

  const visiveis = useMemo(() => {
    const doDia = (agenda?.atividades ?? []).filter((a) => diaLocal(a.inicio, fuso) === diaAtivo);
    return secoes(filtrar(doDia, { busca, recursos, soFavoritas }, favoritas), agora());
  }, [agenda, fuso, diaAtivo, busca, recursos, soFavoritas, favoritas, agora]);

  if (carregando && !agenda) {
    return <Tela titulo="Agenda"><Carregando rotulo="Carregando a agenda" /></Tela>;
  }

  if (!agenda) {
    return (
      <Tela titulo="Agenda">
        <EstadoTela
          tipo="semInternet"
          titulo="Agenda indisponível"
          texto={erro ?? 'Precisamos de internet uma vez para baixar a agenda. Depois ela funciona sem conexão.'}
          rotuloAcao="Tentar de novo"
          onAcao={() => void atualizar()}
        />
      </Tela>
    );
  }

  const alternarRecurso = (r: Recurso) => setRecursos((atual) => (atual.includes(r) ? atual.filter((x) => x !== r) : [...atual, r]));
  const nenhum = visiveis.length === 0;

  return (
    <Tela titulo="Agenda" sobretitulo={agenda.evento.nome}>
      {topo}
      <AvisoConexao conexao={conexao} pendentes={pendentes} salvaHaTempo={conexao === 'offline'} />
      <MensagemErro texto={erro} />
      <AbasDias dias={listaDias} ativo={diaAtivo} onMudar={setDia} />
      <CampoBusca rotulo="Buscar palestra ou palestrante" value={busca} onChangeText={setBusca} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel="Filtros" contentContainerStyle={estilos.filtros}>
        <Chip rotulo="Favoritas" icone="favorito" ligado={soFavoritas} onMudar={setSoFavoritas} />
        {RECURSOS.map((r) => <Chip key={r} rotulo={NOME_RECURSO[r]} icone={ICONE_RECURSO[r]} ligado={recursos.includes(r)} onMudar={() => alternarRecurso(r)} />)}
      </ScrollView>

      {nenhum ? (
        <EstadoTela
          tipo="vazio"
          titulo="Nenhuma sessão encontrada"
          texto="Tente outro dia ou tire algum filtro."
          {...(busca || recursos.length || soFavoritas
            ? { rotuloAcao: 'Limpar busca e filtros', onAcao: () => { setBusca(''); setRecursos([]); setSoFavoritas(false); } }
            : {})}
        />
      ) : (
        visiveis.map((s) => (
          <Secao key={s.titulo} titulo={`${s.titulo} · ${s.atividades.length === 1 ? '1 sessão' : `${s.atividades.length} sessões`}`}>
            {s.atividades.map((a) => (
              <CartaoAtividade
                key={a.id}
                atividade={a}
                fuso={fuso}
                agora={s.titulo === 'Agora'}
                favorita={favoritas.has(a.id)}
                onAbrir={() => onAbrir(a.id)}
                onFavoritar={() => void alternarFavorita(a.id)}
              />
            ))}
          </Secao>
        ))
      )}
    </Tela>
  );
}

export function TelaDetalhe({ atividadeId, onVoltar }: { atividadeId: string; onVoltar: () => void }) {
  const { agenda, favoritas, alternarFavorita } = useAgenda();
  const a = agenda?.atividades.find((x) => x.id === atividadeId);
  const fuso = agenda?.evento.fuso ?? 'America/Fortaleza';

  if (!a) {
    return (
      <Tela titulo="Palestra não encontrada" voltar={onVoltar} rotuloVoltar="Voltar para a agenda">
        <EstadoTela tipo="vazio" titulo="Ela pode ter saído da agenda." />
      </Tela>
    );
  }

  const favorita = favoritas.has(a.id);
  const quando = new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(a.inicio));
  return (
    <Tela
      titulo={a.titulo}
      voltar={onVoltar}
      rotuloVoltar="Voltar para a agenda"
      acao={<BotaoFavorito titulo={a.titulo} ligado={favorita} onPress={() => void alternarFavorita(a.id)} />}
      rodape={
        <Botao
          variante={favorita ? 'secundario' : 'primario'}
          icone={favorita ? 'favoritado' : 'favorito'}
          rotulo={favorita ? 'Nas suas favoritas' : 'Salvar nas favoritas'}
          onPress={() => void alternarFavorita(a.id)}
        />
      }
    >
      <Selos recursos={a.recursos} />
      <Info icone="hora" rotulo="Quando" valor={`${quando}, ${hora(a.inicio, fuso)} às ${hora(a.fim, fuso)}`} />
      {a.sala ? <Info icone="local" rotulo="Onde" valor={`${a.sala.nome} · ${a.sala.local}`} detalhe={a.sala.acessibilidade} /> : null}
      {a.palestrantes.length ? (
        <Secao titulo="Quem fala">
          {a.palestrantes.map((p) => (
            <View key={p.nome} style={estilos.pessoa}>
              <Avatar nome={p.nome} tamanho={48} />
              <Texto variante="corpoGrande" style={estilos.flex}>
                {p.nome}
                {p.cargo ? <Texto tom="suave">{`\n${p.cargo}`}</Texto> : null}
              </Texto>
            </View>
          ))}
        </Secao>
      ) : null}
      {a.resumo ? (
        <Secao titulo="Sobre">
          <Texto variante="corpoGrande">{a.resumo}</Texto>
        </Secao>
      ) : null}
    </Tela>
  );
}

function Info({ icone, rotulo, valor, detalhe }: { icone: NomeIcone; rotulo: string; valor: string; detalhe?: string | null }) {
  const { cartela: c } = useTema();
  return (
    <Cartao>
      <View accessible style={estilos.info}>
        <View style={[estilos.iconeInfo, { backgroundColor: c.marcaSuave }]}><Icone nome={icone} cor={c.sobreMarcaSuave} /></View>
        <View style={estilos.flex}>
          <Texto variante="rotulo" tom="suave">{rotulo}</Texto>
          <Texto variante="corpoGrande">{valor}</Texto>
          {detalhe ? <Texto tom="suave">{detalhe}</Texto> : null}
        </View>
      </View>
    </Cartao>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  filtros: { flexDirection: 'row', gap: espaco['2'], paddingRight: espaco['4'] },
  pessoa: { flexDirection: 'row', alignItems: 'center', gap: espaco['3'] },
  info: { flexDirection: 'row', gap: espaco['3'] },
  iconeInfo: { width: 40, height: 40, borderRadius: raio.pill, alignItems: 'center', justifyContent: 'center' },
});
