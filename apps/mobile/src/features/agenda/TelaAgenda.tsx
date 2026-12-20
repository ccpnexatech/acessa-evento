/**
 * Agenda do evento: dias, busca, filtros de acessibilidade e a lista de
 * atividades. Recebe a navegação por callback, para ser testada sem o roteador.
 */
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { CampoBusca, Carregando, Chip, EstadoTela, MensagemErro, Secao, Tela } from '@acessa-evento/ui';
import type { NomeIcone } from '@acessa-evento/ui';
import { usePuxar } from '../../shared/hooks/usePuxar';
import { useAgenda } from './ProvedorAgenda';
import { AbasDias, AvisoConexao, CartaoAtividade } from './componentes';
import { NOME_RECURSO, diaInicial, diaLocal, dias as calcularDias, filtrar, secoes } from './modelo';
import type { Recurso } from './modelo';

const RECURSOS: readonly Recurso[] = ['libras', 'legenda', 'audiodescricao'];

const ICONE_RECURSO: Readonly<Record<Recurso, NomeIcone>> = { libras: 'libras', legenda: 'legenda', audiodescricao: 'audio' };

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
    <Tela titulo="Agenda" sobretitulo={agenda.evento.nome} {...puxar}>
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
                selecionado={a.id === selecionada}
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

const estilos = StyleSheet.create({
  filtros: { flexDirection: 'row', gap: espaco['2'], paddingRight: espaco['4'] },
});
