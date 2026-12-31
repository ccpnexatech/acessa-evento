/**
 * Agenda do evento: dias, busca, filtros de acessibilidade e a lista de
 * atividades. Recebe a navegação por callback, para ser testada sem o roteador.
 */
import type { ReactNode } from 'react';
import { CampoBusca, EstadoTela, MensagemErro, Tela } from '@acessa-evento/ui';
import { usePuxar } from '../../shared/hooks/usePuxar';
import { AbasDias } from './AbasDias';
import { AvisoConexao } from './AvisoConexao';
import { ChipsDaAgenda } from './ChipsDaAgenda';
import { EsqueletoDaAgenda } from './EsqueletoDaAgenda';
import { ListaDaAgenda } from './ListaDaAgenda';
import { useAgenda } from './ProvedorAgenda';
import { useFiltrosDaAgenda } from './useFiltrosDaAgenda';

const SEM_ATIVIDADES: readonly never[] = [];
const agoraDoRelogio = () => new Date();

interface PropsAgenda {
  readonly onAbrir: (atividadeId: string) => void;
  readonly agora?: () => Date;
  /** Conteúdo acima dos filtros, como o atalho do ingresso. */
  readonly topo?: ReactNode;
  /** Ação no canto do topo (avisos). */
  readonly acao?: ReactNode;
  /** Palestra aberta ao lado, no dobrável aberto (ADR 0047). */
  readonly selecionada?: string;
}

export function TelaAgenda({ onAbrir, agora = agoraDoRelogio, topo, acao, selecionada }: PropsAgenda) {
  const { agenda, carregando, conexao, erro, favoritas, pendentes, alternarFavorita, atualizar } = useAgenda();
  const fuso = agenda?.evento.fuso ?? 'America/Fortaleza';
  const filtros = useFiltrosDaAgenda({ atividades: agenda?.atividades ?? SEM_ATIVIDADES, fuso, favoritas, agora });
  // A agenda já se atualiza sozinha ao voltar para o app; puxar é o atalho de quem quer agora.
  const puxar = usePuxar(atualizar);
  if (carregando && !agenda) return <Tela titulo="Hoje" {...(acao ? { acao } : {})}><EsqueletoDaAgenda /></Tela>;
  if (!agenda) {
    return (
      <Tela titulo="Hoje" {...(acao ? { acao } : {})}>
        {topo}
        <EstadoTela tipo="semInternet" titulo="Agenda indisponível" texto={erro ?? 'Precisamos de internet uma vez para baixar a agenda. Depois ela funciona sem conexão.'}
          rotuloAcao="Tentar de novo" onAcao={() => void atualizar()} />
      </Tela>
    );
  }
  return (
    <Tela titulo="Hoje" {...(acao ? { acao } : {})} sobretitulo={agenda.evento.nome} {...puxar}>
      {topo}
      <AvisoConexao conexao={conexao} pendentes={pendentes} salvaHaTempo={conexao === 'offline'} />
      <MensagemErro texto={erro} />
      <AbasDias dias={filtros.dias} ativo={filtros.dia} aoMudar={filtros.setDia} />
      <CampoBusca rotulo="Buscar palestra ou palestrante" value={filtros.filtro.busca} onChangeText={filtros.buscar} />
      <ChipsDaAgenda filtros={filtros} />
      <ListaDaAgenda filtros={filtros} fuso={fuso} favoritas={favoritas} {...(selecionada ? { selecionada } : {})} onAbrir={onAbrir} onFavoritar={(id) => void alternarFavorita(id)} />
    </Tela>
  );
}
