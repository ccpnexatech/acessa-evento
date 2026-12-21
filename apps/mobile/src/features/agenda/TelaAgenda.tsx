/**
 * Agenda do evento: dias, busca, filtros de acessibilidade e a lista de
 * atividades. Recebe a navegação por callback, para ser testada sem o roteador.
 */
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { CampoBusca, Chip, EstadoTela, MensagemErro, Tela } from '@acessa-evento/ui';
import { usePuxar } from '../../shared/hooks/usePuxar';
import { useAgenda } from './ProvedorAgenda';
import { AbasDias } from './AbasDias';
import { AvisoConexao } from './AvisoConexao';
import { CartaoAtividade } from './CartaoAtividade';
import { EsqueletoDaAgenda } from './EsqueletoDaAgenda';
import { ICONE_DO_RECURSO } from './SelosDeRecurso';
import { SecaoDeSessoes } from './SecaoDeSessoes';
import { NOME_RECURSO, diaInicial, diaLocal, dias as calcularDias, filtrar, secoes } from './modelo';
import type { Recurso } from './modelo';

const RECURSOS: readonly Recurso[] = ['libras', 'legenda', 'audiodescricao'];

interface PropsAgenda {
  readonly onAbrir: (atividadeId: string) => void;
  readonly agora?: () => Date;
  /** Conteúdo acima dos filtros, como o atalho do ingresso. */
  readonly topo?: ReactNode;
  /** Palestra aberta ao lado, no dobrável aberto (ADR 0047). */
  readonly selecionada?: string;
}

export function TelaAgenda({ onAbrir, agora = () => new Date(), topo, selecionada }: PropsAgenda) {
  const { agenda, carregando, conexao, erro, favoritas, pendentes, alternarFavorita, atualizar } = useAgenda();
  const fuso = agenda?.evento.fuso ?? 'America/Fortaleza';
  const listaDias = useMemo(() => calcularDias(agenda?.atividades ?? [], fuso), [agenda, fuso]);
  const [dia, setDia] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [soFavoritas, setSoFavoritas] = useState(false);
  const diaAtivo = dia ?? diaInicial(listaDias, agora(), fuso);
  // A agenda já se atualiza sozinha ao voltar para o app; puxar é o atalho de quem quer agora.
  const puxar = usePuxar(atualizar);

  const visiveis = useMemo(() => {
    const doDia = (agenda?.atividades ?? []).filter((atividade) => diaLocal(atividade.inicio, fuso) === diaAtivo);
    return secoes(filtrar(doDia, { busca, recursos, soFavoritas }, favoritas), agora());
  }, [agenda, fuso, diaAtivo, busca, recursos, soFavoritas, favoritas, agora]);

  if (carregando && !agenda) {
    return <Tela titulo="Agenda"><EsqueletoDaAgenda /></Tela>;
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

  const alternarRecurso = (recurso: Recurso) => setRecursos((atual) => (atual.includes(recurso) ? atual.filter((marcado) => marcado !== recurso) : [...atual, recurso]));
  const nenhum = visiveis.length === 0;

  return (
    <Tela titulo="Agenda" sobretitulo={agenda.evento.nome} {...puxar}>
      {topo}
      <AvisoConexao conexao={conexao} pendentes={pendentes} salvaHaTempo={conexao === 'offline'} />
      <MensagemErro texto={erro} />
      <AbasDias dias={listaDias} ativo={diaAtivo} aoMudar={setDia} />
      <CampoBusca rotulo="Buscar palestra ou palestrante" value={busca} onChangeText={setBusca} />
      <View className="-mx-4">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel="Filtros">
          <View className="flex-row gap-2 px-4">
        <Chip rotulo="Favoritas" icone="favorito" ligado={soFavoritas} onMudar={setSoFavoritas} />
        {RECURSOS.map((recurso) => <Chip key={recurso} rotulo={NOME_RECURSO[recurso]} icone={ICONE_DO_RECURSO[recurso]} ligado={recursos.includes(recurso)} onMudar={() => alternarRecurso(recurso)} />)}
        </View>
        </ScrollView>
      </View>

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
        visiveis.map((secao) => (
          <SecaoDeSessoes key={secao.titulo} titulo={secao.titulo} total={secao.atividades.length}>
            {secao.atividades.map((atividade) => (
              <CartaoAtividade
                key={atividade.id}
                atividade={atividade}
                fuso={fuso}
                agora={secao.titulo === 'Agora'}
                favorita={favoritas.has(atividade.id)}
                selecionado={atividade.id === selecionada}
                aoAbrir={() => onAbrir(atividade.id)}
                aoFavoritar={() => void alternarFavorita(atividade.id)}
              />
            ))}
          </SecaoDeSessoes>
        ))
      )}
    </Tela>
  );
}

