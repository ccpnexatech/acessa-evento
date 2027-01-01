/** Início do leitor: evento, fila deste aparelho e o ponto onde ele está. */
import { Botao, MensagemErro, Paragrafo, Tela } from '@acessa-evento/ui';
import { ListaDePontos } from './ListaDePontos';
import { useLeitor } from './ProvedorLeitor';
import { resumoDaLista } from './pontos';
import { StatusDaFila } from '../../shared/portao/StatusDaFila';

interface Props {
  /** Escolher não abre a câmera sozinho: quem decide é o botão. */
  readonly onEscolher: () => void;
  readonly onLer: () => void;
  readonly onSair: () => void;
}

export function TelaPontos({ onEscolher, onLer, onSair }: Props) {
  const leitor = useLeitor();
  if (!leitor.pacote) return null;
  return (
    <Tela titulo="Leitor" sobretitulo={leitor.pacote.evento.nome} rodape={<Botao icone="leitor" rotulo="Abrir a câmera" desabilitado={!leitor.ponto} onPress={onLer} />} voltar={onSair}>
      <StatusDaFila naFila={leitor.naFila} conexao={leitor.conexao} />
      <MensagemErro texto={leitor.erro} />
      <ListaDePontos onEscolher={onEscolher} />
      <Paragrafo secundario>{resumoDaLista(leitor.pacote)}</Paragrafo>
      <Botao variante="texto" rotulo="Atualizar a lista" onPress={() => void leitor.atualizar()} />
      <Paragrafo secundario>Não saia da conta com leituras na fila: elas só existem neste aparelho até serem enviadas.</Paragrafo>
    </Tela>
  );
}
