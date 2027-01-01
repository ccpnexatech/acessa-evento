/** Uma pergunta por tela, com as opções como botões grandes. */
import { Bloco, Botao, Tela } from '@acessa-evento/ui';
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
    <Tela titulo={pergunta.texto} capa={<PerguntaAtual rotulo={posicao} texto={pergunta.texto} />} voltar={podeVoltar ? aoVoltar : onFechar} rotuloVoltar={podeVoltar ? 'Voltar' : 'Fechar o assistente'}>
      <Bloco>
        {pergunta.opcoes.map((opcao, indice) => <BotaoOpcao key={`${posicao}-${indice}`} rotulo={opcao.rotulo} selecionada={escolhida === indice} onPress={() => aoEscolher(indice, opcao.destino)} />)}
      </Bloco>
      <Botao variante="texto" rotulo="Não encontrei. Falar com a organização" onPress={aoPedirCanais} />
    </Tela>
  );
}
