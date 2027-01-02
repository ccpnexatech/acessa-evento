/** Ajuda (ADR 0058): as quatro situações que mais acontecem, as dúvidas e como falar com a organização. Funciona sem internet. */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Linking, View } from 'react-native';
import { Anima, Bloco, CartaoIlustrado, ComFolha, FolhaQueSobe, Icone, Linha, Secao, Tela, Texto, Tocavel, useTema } from '@acessa-evento/ui';
import { AssuntoQueAbre } from '../../shared/termos/AssuntoQueAbre';
import { DUVIDAS, RESPOSTAS, SITUACOES } from './situacoes';
import type { Situacao } from './situacoes';

export interface PropsDaAjuda {
  /** Chamar a equipe, só nos dias do evento. */
  readonly agora?: ReactNode;
  readonly onVoltar: () => void;
  readonly onResolver: (situacao: Situacao) => void;
  readonly onEscrever: () => void;
}

export function TelaAjuda({ agora, onVoltar, onResolver, onEscrever }: PropsDaAjuda) {
  const { cartela } = useTema();
  const [aberta, setAberta] = useState<Situacao | null>(null);
  const resposta = aberta ? RESPOSTAS[aberta] : null;
  return (
    <ComFolha folha={resposta && aberta ? <FolhaQueSobe titulo={resposta.titulo} texto={resposta.texto} onFechar={() => setAberta(null)} botao={resposta.acao} aoConfirmar={() => { setAberta(null); onResolver(aberta); }} outro="Fechar" aoOutro={() => setAberta(null)} /> : null}>
    <Tela titulo="Ajuda" voltar={onVoltar}>
      {agora}
      <Tocavel accessibilityRole="button" accessibilityLabel="Emergência médica: ligar 192" vibracao="leve" onPress={() => void Linking.openURL('tel:192')}>
        <View className="min-h-[60px] flex-row items-center gap-3 rounded-[30px] bg-superficie px-3">
          <View className="h-10 w-10 items-center justify-center rounded-pilula bg-erro-suave"><Icone nome="telefone" tamanho={21} cor={cartela.erro} /></View>
          <View className="flex-1"><Texto peso="600" tom="erro">Emergência médica: ligar 192</Texto></View>
        </View>
      </Tocavel>
      <Secao titulo="O que aconteceu?">
        <View className="flex-row flex-wrap gap-3">{SITUACOES.map(({ valor, ...situacao }, posicao) => (
          <View key={valor} className="min-w-[44%] flex-1 basis-[44%]"><Anima jeito="quadrado" espera={posicao * 55}><CartaoIlustrado {...situacao} aberto={aberta === valor} onPress={() => setAberta(valor)} /></Anima></View>
        ))}</View>
      </Secao>
      <Secao titulo="Dúvidas frequentes">
        <Bloco>{DUVIDAS.map(({ pergunta, resposta: texto }) => <AssuntoQueAbre key={pergunta} titulo={pergunta} paragrafos={[texto]} />)}</Bloco>
      </Secao>
      <Bloco><Linha icone="carta" titulo="Escrever para a organização" onPress={onEscrever} /></Bloco>
    </Tela>
    </ComFolha>
  );
}
