/** "Isso respondeu sua dúvida?" e o agradecimento depois. A avaliação é anônima. */
import { View } from 'react-native';
import { Botao, MensagemErro } from '@acessa-evento/ui';
import { PerguntaAtual } from './PerguntaAtual';
import type { Fim } from './useConversa';

interface Props {
  readonly fim: Fim;
  readonly aoAvaliar: (util: boolean) => void;
  readonly aoFalarComOrganizacao: () => void;
}

export function AvaliacaoDaResposta({ fim, aoAvaliar, aoFalarComOrganizacao }: Props) {
  if (fim === 'sim') return <MensagemErro tom="info" texto="Que bom! Obrigado por avisar." />;
  if (fim === 'nao') {
    return (
      <>
        <MensagemErro tom="info" texto="Obrigado por avisar. A organização vê quais respostas não ajudaram, sem saber quem respondeu." />
        <Botao rotulo="Falar com a organização" onPress={aoFalarComOrganizacao} />
      </>
    );
  }
  return (
    <View className="gap-3">
      <PerguntaAtual texto="Isso respondeu sua dúvida?" />
      <View className="flex-row gap-3">
        <View className="flex-1"><Botao rotulo="Sim" onPress={() => aoAvaliar(true)} /></View>
        <View className="flex-1"><Botao variante="secundario" rotulo="Não" onPress={() => aoAvaliar(false)} /></View>
      </View>
    </View>
  );
}
