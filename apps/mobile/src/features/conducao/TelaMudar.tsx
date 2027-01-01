/** O que aconteceu? Adiar ou cancelar, com o motivo e o que acontece com quem já tem ingresso. */
import { useState } from 'react';
import { View } from 'react-native';
import { Bloco, Botao, CampoTexto, Chip, ConfirmacaoDestrutiva, EstadoTela, MensagemErro, OpcaoRadio, Secao, Tela } from '@acessa-evento/ui';
import { LinhaDeInformacao } from '../../shared/evento/LinhaDeInformacao';
import { diasSugeridos } from './diasSugeridos';
import type { ApiConducao } from './api';
import type { EventoConduzido } from './modelo';
import { useMudanca } from './useMudanca';

const MOTIVOS = ['O lugar não ficou pronto', 'Faltou apoio', 'Previsão de chuva'] as const;
const quemEAvisado = (total: number): string => (total === 1 ? '1 pessoa recebe um aviso agora' : `${total} pessoas recebem um aviso agora`);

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
        <EstadoTela tipo="sucesso" titulo="Todo mundo foi avisado" texto={`O aviso está no app de quem tem ingresso. ${avisados === 1 ? '1 e-mail enviado' : `${avisados} e-mails enviados`}.`} />
      </Tela>
    );
  }
  const verbo = acao === 'adiar' ? 'Adiar o evento' : 'Cancelar o evento';
  return (
    <Tela titulo="O que aconteceu?" voltar={onVoltar} rodape={<Botao variante={acao === 'cancelar' ? 'perigo' : 'primario'} rotulo={verbo} carregando={mudanca.enviando} rotuloCarregando="Avisando…" onPress={pedir} />}>
      <View accessibilityRole="radiogroup" accessibilityLabel="O que aconteceu"><Bloco>
        <OpcaoRadio rotulo="Adiar" dica="O evento acontece em outro dia" marcado={acao === 'adiar'} onPress={() => mudanca.setAcao('adiar')} />
        <OpcaoRadio rotulo="Cancelar" dica="O evento não acontece mais" marcado={acao === 'cancelar'} onPress={() => mudanca.setAcao('cancelar')} />
      </Bloco></View>
      {acao === 'adiar' ? <Secao titulo="Para quando?"><View className="flex-row flex-wrap gap-2">{diasSugeridos(evento).map(({ rotulo, dia }) => <Chip key={dia} rotulo={rotulo} ligado={mudanca.dia === dia} onMudar={() => mudanca.setDia(dia)} />)}</View></Secao> : null}
      {acao === 'adiar' ? <CampoTexto rotulo="Novo dia" dica="dia/mês/ano" keyboardType="number-pad" value={mudanca.dia} onChangeText={mudanca.setDia} /> : null}
      <Secao titulo="Por quê?"><View className="flex-row flex-wrap gap-2">{MOTIVOS.map((motivo) => <Chip key={motivo} rotulo={motivo} ligado={mudanca.motivo === motivo} onMudar={() => mudanca.setMotivo(motivo)} />)}</View></Secao>
      <CampoTexto rotulo="Motivo" dica="As pessoas vão ler" value={mudanca.motivo} onChangeText={mudanca.setMotivo} maxLength={200} />
      <MensagemErro texto={mudanca.erro} />
      <Secao titulo="O que acontece com quem vai"><Bloco>
        <LinhaDeInformacao titulo={quemEAvisado(evento.confirmados ?? 0)} texto={acao === 'adiar' ? 'O ingresso já vale para o novo dia' : 'No app e por e-mail'} />
        <LinhaDeInformacao titulo={acao === 'adiar' ? 'Quem não puder ir devolve' : 'O evento sai da lista'} texto={acao === 'adiar' ? 'A vaga passa para outra pessoa' : 'Ninguém mais consegue entrar'} />
      </Bloco></Secao>
      <ConfirmacaoDestrutiva visivel={confirmar} titulo={`${verbo}?`} mensagem={acao === 'adiar' ? 'O aviso sai na hora.' : 'O aviso sai na hora. Não dá para desfazer.'} rotuloConfirmar={verbo} rotuloCancelar="Voltar" onCancelar={() => setConfirmar(false)} onConfirmar={() => { setConfirmar(false); mudanca.enviar(); }} />
    </Tela>
  );
}
