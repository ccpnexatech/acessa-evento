/** Ajuda (ADR 0058): as quatro situações que mais acontecem, as dúvidas e como falar com a organização. Funciona sem internet. */
import { useState } from 'react';
import { Linking, View } from 'react-native';
import { Bloco, Botao, CartaoIlustrado, Icone, Linha, Secao, Tela, Texto, Titulo, Tocavel, useTema } from '@acessa-evento/ui';
import { AssuntoQueAbre } from '../../shared/termos/AssuntoQueAbre';
import { DUVIDAS, RESPOSTAS, SITUACOES } from './situacoes';
import type { Situacao } from './situacoes';

interface Props {
  readonly onVoltar: () => void;
  readonly onResolver: (situacao: Situacao) => void;
  readonly onEscrever: () => void;
}

export function TelaAjuda({ onVoltar, onResolver, onEscrever }: Props) {
  const { cartela } = useTema();
  const [aberta, setAberta] = useState<Situacao | null>(null);
  const resposta = aberta ? RESPOSTAS[aberta] : null;
  return (
    <Tela titulo="Ajuda" voltar={onVoltar}>
      <Tocavel accessibilityRole="button" accessibilityLabel="Emergência médica: ligar 192" vibracao="leve" onPress={() => void Linking.openURL('tel:192')}>
        <View className="min-h-[60px] flex-row items-center gap-3 rounded-[30px] bg-superficie px-3">
          <View className="h-10 w-10 items-center justify-center rounded-pilula bg-erro-suave"><Icone nome="telefone" tamanho={21} cor={cartela.erro} /></View>
          <View className="flex-1"><Texto peso="600" tom="erro">Emergência médica: ligar 192</Texto></View>
        </View>
      </Tocavel>
      <Secao titulo="O que aconteceu?">
        <View className="flex-row flex-wrap gap-3">{SITUACOES.map(({ valor, ...situacao }) => (
          <View key={valor} className="min-w-[44%] flex-1 basis-[44%]"><CartaoIlustrado {...situacao} aberto={aberta === valor} onPress={() => setAberta(aberta === valor ? null : valor)} /></View>
        ))}</View>
        {resposta && aberta ? (
          <View className="gap-2 rounded-bloco bg-superficie p-[22px]" accessibilityLiveRegion="polite">
            <Titulo nivel="secao">{resposta.titulo}</Titulo>
            <Texto tom="suave">{resposta.texto}</Texto>
            <View className="mt-3"><Botao rotulo={resposta.acao} onPress={() => onResolver(aberta)} /></View>
          </View>
        ) : null}
      </Secao>
      <Secao titulo="Dúvidas frequentes">
        <Bloco>{DUVIDAS.map(({ pergunta, resposta: texto }) => <AssuntoQueAbre key={pergunta} titulo={pergunta} paragrafos={[texto]} />)}</Bloco>
      </Secao>
      <Bloco><Linha icone="carta" titulo="Falar com a organização" onPress={onEscrever} /></Bloco>
    </Tela>
  );
}
