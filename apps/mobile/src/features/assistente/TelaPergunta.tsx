/** Uma pergunta por tela, com as opções como botões grandes. */
import { View } from 'react-native';
import { Botao, Tela } from '@acessa-evento/ui';
import { BotaoOpcao } from './BotaoOpcao';
import { PerguntaAtual } from './PerguntaAtual';
import type { Pergunta } from './modelo';

interface Props {
  readonly pergunta: Pergunta;
  readonly posicao: string;
  readonly escolhida: number | undefined;
  readonly podeVoltar: boolean;
  readonly aoEscolher: (indice: number, destino: string) => void;
  readonly aoVoltar: () => void;
  readonly aoPedirCanais: () => void;
  readonly onFechar: () => void;
}

export function TelaPergunta({ pergunta, posicao, escolhida, podeVoltar, aoEscolher, aoVoltar, aoPedirCanais, onFechar }: Props) {
  return (
    <Tela titulo="Assistente do evento">
      <PerguntaAtual rotulo={posicao} texto={pergunta.texto} />
      <View className="gap-2">
        {pergunta.opcoes.map((opcao, indice) => <BotaoOpcao key={`${posicao}-${indice}`} rotulo={opcao.rotulo} selecionada={escolhida === indice} onPress={() => aoEscolher(indice, opcao.destino)} />)}
      </View>
      {podeVoltar ? <Botao variante="secundario" rotulo="Voltar" onPress={aoVoltar} /> : null}
      <Botao variante="texto" rotulo="Não encontrei. Falar com a organização" onPress={aoPedirCanais} />
      <Botao variante="texto" rotulo="Fechar o assistente" onPress={onFechar} />
    </Tela>
  );
}
