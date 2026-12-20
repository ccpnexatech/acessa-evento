/** Início do leitor: evento, fila deste aparelho e o ponto onde ele está. */
import { Botao, MensagemErro, Paragrafo, Tela } from '@acessa-evento/ui';
import { ListaDePontos } from './ListaDePontos';
import { useLeitor } from './ProvedorLeitor';
import { resumoDaLista } from './pontos';
import { StatusDaFila } from '../../shared/portao/StatusDaFila';

interface Props {
  readonly onLer: () => void;
  readonly onBuscar: () => void;
  readonly onSair: () => void;
}

export function TelaPontos({ onLer, onBuscar, onSair }: Props) {
  const leitor = useLeitor();
  if (!leitor.pacote) return null;
  return (
    <Tela titulo="Leitor" sobretitulo={leitor.pacote.evento.nome} rodape={<Botao icone="leitor" rotulo="Ler QR" desabilitado={!leitor.ponto} onPress={onLer} />} voltar={onSair}>
      <StatusDaFila naFila={leitor.naFila} conexao={leitor.conexao} />
      <MensagemErro texto={leitor.erro} />
      <ListaDePontos />
      <Botao variante="secundario" rotulo="Buscar pelo nome" desabilitado={!leitor.ponto} onPress={onBuscar} />
      <Paragrafo secundario>{resumoDaLista(leitor.pacote)}</Paragrafo>
      <Botao variante="texto" rotulo="Atualizar a lista" onPress={() => void leitor.atualizar()} />
      <Paragrafo secundario>Não saia da conta com leituras na fila: elas só existem neste aparelho até serem enviadas.</Paragrafo>
    </Tela>
  );
}
