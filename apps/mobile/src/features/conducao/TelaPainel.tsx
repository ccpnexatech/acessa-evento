/** O painel de um evento: o ingresso, o próximo passo em destaque e os caminhos, dos mais usados aos mais raros. */
import { useState } from 'react';
import { Aviso, Bilhete, Botao, MensagemErro, Tela } from '@acessa-evento/ui';
import { bilheteDoEvento, fraseDoEvento, hojeEmFortaleza } from '../../shared/evento/bilhete';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ApiConducao } from './api';
import { FaltaParaAbrir } from '../../shared/organizador/FaltaParaAbrir';
import { CaminhosDoPainel } from './CaminhosDoPainel';
import type { Caminhos } from './CaminhosDoPainel';
import { EmConferencia } from './EmConferencia';
import { itensParaAbrir } from './itensParaAbrir';
import { momentoDo, NOME_CURTO_DO_MOMENTO, quantosIngressos } from './modelo';
import type { EventoConduzido } from './modelo';
import { Pilula } from './Pilula';
import { RecadoDoMomento } from './RecadoDoMomento';

interface Props extends Caminhos {
  readonly evento: EventoConduzido;
  readonly api: Pick<ApiConducao, 'abrir'>;
  readonly onMudou: () => void;
  readonly onVoltar: () => void;
  readonly hoje?: string;
}

export function TelaPainel({ evento, api, onMudou, onVoltar, hoje = hojeEmFortaleza(), ...caminhos }: Props) {
  const envio = useEnvio();
  const [abriu, setAbriu] = useState(false);
  const [montando, setMontando] = useState(false);
  const momento = momentoDo(evento, hoje);
  const abrir = () => void envio.enviar(async () => { setAbriu((await api.abrir(evento.slug)) === 'aberto'); onMudou(); });
  const semVagas = !evento.vagas;
  const rodape = momento !== 'rascunho' ? undefined : semVagas
    ? <Botao rotulo="Dizer quantas pessoas cabem" onPress={() => caminhos.onIr('vagas')} />
    : <Botao rotulo="Abrir inscrições" rotuloCarregando="Abrindo…" carregando={envio.enviando} onPress={abrir} />;
  if (momento === 'conferencia' && !montando) return <EmConferencia evento={evento} onContinuar={() => setMontando(true)} onVoltar={onVoltar} />;
  return (
    <Tela titulo={evento.nome} voltar={onVoltar} rodape={rodape} acao={<Pilula texto={momento === 'aberto' ? quantosIngressos(evento.confirmados ?? 0) : NOME_CURTO_DO_MOMENTO[momento]} />}
      capa={<Bilhete {...bilheteDoEvento(evento, hoje)} descricao={fraseDoEvento(evento)} recortado />}>
      {abriu ? <Aviso tom="sucesso" titulo="As inscrições estão abertas">Agora é só compartilhar.</Aviso> : <RecadoDoMomento momento={momento} />}
      <MensagemErro texto={envio.erro} />
      {momento === 'rascunho' || momento === 'conferencia' ? <FaltaParaAbrir itens={itensParaAbrir(evento, hoje)} onAbrir={caminhos.onIr} /> : null}
      <CaminhosDoPainel evento={evento} podeMudar={momento !== 'cancelado' && momento !== 'foi'} {...caminhos} />
    </Tela>
  );
}
