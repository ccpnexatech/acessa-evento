/**
 * A programação do evento (ADR 0058): a arte no alto, os dias, "Minha agenda"
 * e, em cada horário, os cartões do que acontece ao mesmo tempo. Busca e
 * filtros de acessibilidade abrem na lupa. Recebe a navegação por callback.
 */
import { useState } from 'react';
import { AbasDeTexto, BotaoRedondo, EstadoTela, MensagemErro, PaginaComArte, Texto } from '@acessa-evento/ui';
import { View } from 'react-native';
import { usePuxar } from '../../shared/hooks/usePuxar';
import { AvisoConexao } from './AvisoConexao';
import { EsqueletoDaAgenda } from './EsqueletoDaAgenda';
import { PessoasDaProgramacao } from './PessoasDaProgramacao';
import { useAgenda } from './ProvedorAgenda';
import { Programacao } from './Programacao';
import { useFiltrosDaAgenda } from './useFiltrosDaAgenda';

const SEM_ATIVIDADES: readonly never[] = [];
const agoraDoRelogio = () => new Date();
const ABAS = [{ valor: 'programacao', rotulo: 'Programação' }, { valor: 'pessoas', rotulo: 'Pessoas' }] as const;

interface PropsAgenda {
  readonly onAbrir: (atividadeId: string) => void;
  readonly onVoltar: () => void;
  readonly agora?: () => Date;
  /** Desenho do evento da vez e quando ele é, para o alto da página. */
  readonly evento: { readonly nome: string; readonly arte?: string | null | undefined; readonly tipo?: string | undefined; readonly quando: string };
  /** Palestra aberta ao lado, no dobrável aberto (ADR 0047). */
  readonly selecionada?: string;
}

export function TelaAgenda({ onAbrir, onVoltar, agora = agoraDoRelogio, evento, selecionada }: PropsAgenda) {
  const { agenda, carregando, conexao, erro, favoritas, pendentes, alternarFavorita, atualizar } = useAgenda();
  const [aba, setAba] = useState<string>('programacao');
  const [buscando, setBuscando] = useState(false);
  const puxar = usePuxar(atualizar);
  const fuso = agenda?.evento.fuso ?? 'America/Fortaleza';
  const filtros = useFiltrosDaAgenda({ atividades: agenda?.atividades ?? SEM_ATIVIDADES, fuso, favoritas, agora });
  const alternarBusca = () => { if (buscando) filtros.limpar(); setBuscando(!buscando); };
  const acoes = { fuso, favoritas, selecionada, onAbrir, onFavoritar: (id: string) => void alternarFavorita(id) };
  const vazia = agenda && !agenda.atividades.length;
  return (
    <PaginaComArte baixa {...puxar} nome={evento.nome} arte={evento.arte} tipo={evento.tipo} voltar={onVoltar} acao={<BotaoRedondo icone={buscando ? 'fechar' : 'buscar'} rotulo={buscando ? 'Fechar a busca' : 'Buscar na programação'} onPress={alternarBusca} />}>
      <View className="gap-1 px-1">
        <Texto variante="tituloMedio">{evento.quando}</Texto>
        {agenda ? <Texto tom="suave">{agenda.evento.local}</Texto> : null}
      </View>
      {agenda && !vazia ? <AbasDeTexto rotulo="O que ver" opcoes={ABAS} escolhida={aba} aoEscolher={setAba} /> : null}
      <AvisoConexao conexao={agenda ? conexao : 'online'} pendentes={pendentes} salvaHaTempo={conexao === 'offline'} />
      <MensagemErro texto={agenda ? erro : null} />
      {carregando && !agenda ? <EsqueletoDaAgenda /> : null}
      {!agenda && !carregando ? <EstadoTela tipo="semInternet" titulo="Agenda indisponível" texto={erro ?? 'Precisamos de internet uma vez para baixar a agenda. Depois ela funciona sem conexão.'} rotuloAcao="Tentar de novo" onAcao={() => void atualizar()} /> : null}
      {vazia ? <EstadoTela tipo="vazio" titulo="A programação ainda não saiu" texto="Assim que a organização publicar, ela aparece aqui e funciona sem internet." /> : null}
      {agenda && !vazia && aba === 'programacao' ? <Programacao filtros={filtros} buscando={buscando} acoes={acoes} agora={agora()} /> : null}
      {agenda && aba === 'pessoas' ? <PessoasDaProgramacao atividades={agenda.atividades} fuso={fuso} onAbrir={onAbrir} /> : null}
    </PaginaComArte>
  );
}
