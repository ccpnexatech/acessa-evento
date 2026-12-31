/** O que aconteceu? Adiar ou cancelar, com o motivo e o que acontece com quem já tem ingresso. */
import { useState } from 'react';
import { View } from 'react-native';
import { Aviso, Botao, CampoTexto, ConfirmacaoDestrutiva, EstadoTela, MensagemErro, OpcaoRadio, Tela } from '@acessa-evento/ui';
import type { ApiConducao } from './api';
import { quantasPessoas } from './modelo';
import type { EventoConduzido } from './modelo';
import { useMudanca } from './useMudanca';

interface Props {
  readonly evento: EventoConduzido;
  readonly api: Pick<ApiConducao, 'adiar' | 'cancelar'>;
  readonly onMudou: () => void;
  readonly onVoltar: () => void;
}

export function TelaMudar({ evento, api, onMudou, onVoltar }: Props) {
  const mudanca = useMudanca(evento, api, onMudou);
  const [confirmar, setConfirmar] = useState(false);
  const { acao, avisados } = mudanca;
  const pedir = () => { if (mudanca.conferir()) setConfirmar(true); };
  if (avisados !== null) {
    return (
      <Tela titulo={acao === 'adiar' ? 'O dia mudou' : 'Evento cancelado'} rodape={<Botao rotulo="Concluir" onPress={onVoltar} />}>
        <EstadoTela tipo="sucesso" titulo="Todo mundo foi avisado" texto={`${quantasPessoas(evento.confirmados ?? 0)} e receberam o aviso no app. ${avisados === 1 ? '1 e-mail enviado' : `${avisados} e-mails enviados`}.`} />
      </Tela>
    );
  }
  const verbo = acao === 'adiar' ? 'Mudar o dia' : 'Cancelar o evento';
  return (
    <Tela titulo="O que aconteceu?" voltar={onVoltar} rodape={<Botao variante={acao === 'cancelar' ? 'perigo' : 'primario'} rotulo={verbo} carregando={mudanca.enviando} rotuloCarregando="Avisando…" onPress={pedir} />}>
      <View accessibilityRole="radiogroup" accessibilityLabel="O que aconteceu" className="gap-2">
        <OpcaoRadio rotulo="Mudar o dia" dica="O evento acontece em outro dia" marcado={acao === 'adiar'} onPress={() => mudanca.setAcao('adiar')} />
        <OpcaoRadio rotulo="Cancelar" dica="O evento não acontece mais" marcado={acao === 'cancelar'} onPress={() => mudanca.setAcao('cancelar')} />
      </View>
      {acao === 'adiar' ? <CampoTexto rotulo="Novo dia" dica="dia/mês/ano" keyboardType="number-pad" value={mudanca.dia} onChangeText={mudanca.setDia} /> : null}
      <CampoTexto rotulo="Motivo" dica="As pessoas vão ler" value={mudanca.motivo} onChangeText={mudanca.setMotivo} maxLength={200} />
      <MensagemErro texto={mudanca.erro} />
      <Aviso titulo={quantasPessoas(evento.confirmados ?? 0)}>{acao === 'adiar' ? 'Elas recebem um aviso agora. O ingresso já vale para o novo dia, e quem não puder ir devolve.' : 'Elas recebem um aviso agora, e o evento sai da lista.'}</Aviso>
      <ConfirmacaoDestrutiva visivel={confirmar} titulo={`${verbo}?`} mensagem={acao === 'adiar' ? 'O aviso sai na hora.' : 'O aviso sai na hora. Não dá para desfazer.'} rotuloConfirmar={verbo} rotuloCancelar="Voltar" onCancelar={() => setConfirmar(false)} onConfirmar={() => { setConfirmar(false); mudanca.enviar(); }} />
    </Tela>
  );
}
