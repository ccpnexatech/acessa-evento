/** "O que aconteceu?": adiar ou cancelar, com o que acontece com quem já tem ingresso escrito antes do botão (ADR 0060). */
import { useState } from 'react';
import { View } from 'react-native';
import { Anima, Bloco, Botao, ComFolha, FileiraDeOpcoes, OpcaoRadio, PaginaDeEspera, Secao, Tela } from '@acessa-evento/ui';
import { hojeEmFortaleza } from '../../shared/evento/bilhete';
import { LinhaDeInformacao } from '../../shared/evento/LinhaDeInformacao';
import type { ApiConducao } from './api';
import { FolhaDeMudar } from './FolhaDeMudar';
import type { EventoCuidado } from './modelo';
import { ACOES, consequencias, MOTIVOS, periodosSugeridos, pessoasEscritas } from './mudanca';
import type { Acao } from './mudanca';

interface Props {
  readonly evento: EventoCuidado;
  readonly api: Pick<ApiConducao, 'adiar' | 'cancelar'>;
  readonly onMudou: () => void;
  readonly onMeusEventos: () => void;
  readonly onVoltar: () => void;
  readonly hoje?: string;
}

export function TelaMudar({ evento, api, onMudou, onMeusEventos, onVoltar, hoje = hojeEmFortaleza() }: Props) {
  const [acao, setAcao] = useState<Acao>('adiar');
  /** Guardados ao abrir: depois de adiar, o evento já tem outro dia. */
  const [periodos] = useState(() => periodosSugeridos(evento, hoje));
  const [periodo, setPeriodo] = useState(periodos[0]);
  const [motivo, setMotivo] = useState<string>(MOTIVOS[0]);
  const [confirmando, setConfirmando] = useState(false);
  const [feito, setFeito] = useState(false);
  const total = evento.confirmados ?? 0;
  const adiando = acao === 'adiar';
  if (feito) {
    return <PaginaDeEspera soTexto arte={evento.arte} tipo={evento.tipo} titulo={adiando ? `Agora é em ${periodo?.nome}` : 'Evento cancelado'} texto={`${pessoasEscritas(total)} ${total === 1 ? 'foi avisada' : 'foram avisadas'}. ${adiando ? 'Os ingressos já valem para o novo dia.' : 'Os ingressos não valem mais.'}`} passos={[]} botao="Meus eventos" aoSeguir={onMeusEventos} />;
  }
  const fechar = (mudou: boolean) => { setConfirmando(false); if (mudou) { setFeito(true); onMudou(); } };
  return (
    <ComFolha folha={confirmando && periodo ? <FolhaDeMudar slug={evento.slug} acao={acao} periodo={periodo} motivo={motivo} total={total} api={api} aoFechar={fechar} /> : null}>
      <Tela titulo="O que aconteceu?" voltar={onVoltar} rodape={<Botao variante={adiando ? 'primario' : 'perigo'} rotulo={adiando ? 'Adiar o evento' : 'Cancelar o evento'} onPress={() => setConfirmando(true)} />}>
        <View accessibilityRole="radiogroup" accessibilityLabel="Adiar ou cancelar"><Bloco>{ACOES.map(({ valor, rotulo, dica }) => <OpcaoRadio key={valor} rotulo={rotulo} dica={dica} marcado={acao === valor} onPress={() => setAcao(valor)} />)}</Bloco></View>
        <Anima key={acao} jeito="entra">
          {adiando ? <Secao titulo="Para quando?"><FileiraDeOpcoes rotulo="Novo dia" opcoes={periodos.map(({ inicio, nome }) => ({ valor: inicio, rotulo: nome }))} escolhidas={[periodo?.inicio ?? '']} aoTocar={(inicio) => setPeriodo(periodos.find((outro) => outro.inicio === inicio))} /></Secao>
            : <Secao titulo="Por quê?"><FileiraDeOpcoes rotulo="Motivo" opcoes={MOTIVOS.map((rotulo) => ({ valor: rotulo, rotulo }))} escolhidas={[motivo]} aoTocar={setMotivo} /></Secao>}
        </Anima>
        <Secao titulo="O que acontece com quem vai"><Bloco>{consequencias(acao, total).map(([titulo, texto]) => <LinhaDeInformacao key={titulo} titulo={titulo} texto={texto} />)}</Bloco></Secao>
      </Tela>
    </ComFolha>
  );
}
