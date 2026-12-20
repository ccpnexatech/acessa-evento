/** A resposta revisada pela organização, com a data da revisão e a avaliação. */
import { Botao, Paragrafo, Tela } from '@acessa-evento/ui';
import { AvaliacaoDaResposta } from './AvaliacaoDaResposta';
import { dataRevisao } from './modelo';
import type { Resposta } from './modelo';
import type { Fim } from './useConversa';

interface Props {
  readonly resposta: Resposta;
  readonly fim: Fim;
  readonly aoAvaliar: (util: boolean) => void;
  readonly aoPedirCanais: () => void;
  readonly aoVoltar: () => void;
  readonly aoRecomecar: () => void;
}

export function TelaResposta({ resposta, fim, aoAvaliar, aoPedirCanais, aoVoltar, aoRecomecar }: Props) {
  return (
    <Tela titulo={resposta.titulo}>
      <Paragrafo>{resposta.texto}</Paragrafo>
      <Paragrafo secundario>{`Revisada pela organização em ${dataRevisao(resposta.revisadaEm)}.`}</Paragrafo>
      <AvaliacaoDaResposta fim={fim} aoAvaliar={aoAvaliar} aoFalarComOrganizacao={aoPedirCanais} />
      <Botao variante="secundario" rotulo="Voltar" onPress={aoVoltar} />
      <Botao variante="texto" rotulo="Fazer outra pergunta" onPress={aoRecomecar} />
    </Tela>
  );
}
