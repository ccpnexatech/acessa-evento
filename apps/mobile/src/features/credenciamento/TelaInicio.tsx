/** Início do credenciamento: quantos entraram, a fila, o portão e as últimas entradas. */
import { Botao, CampoTexto, MensagemErro, Paragrafo, Tela } from '@acessa-evento/ui';
import { PainelDeEntradas } from './PainelDeEntradas';
import { useCredenciamento } from './ProvedorCredenciamento';
import { UltimasEntradas } from './UltimasEntradas';
import { entradasDoEvento } from './entradas';
import { listaBaixada } from '../../shared/portao/lista';
import { StatusDaFila } from '../../shared/portao/StatusDaFila';

interface Props {
  readonly onLer: () => void;
  readonly onBuscar: () => void;
  readonly onSair: () => void;
}

export function TelaInicio({ onLer, onBuscar, onSair }: Props) {
  const credenciamento = useCredenciamento();
  const { pacote } = credenciamento;
  if (!pacote) return null;
  const entradas = entradasDoEvento(pacote.participantes, credenciamento.primeiraEntrada);
  return (
    <Tela titulo="Credenciamento" sobretitulo={pacote.evento.nome} rodape={<Botao icone="leitor" rotulo="Ler QR" onPress={onLer} />} voltar={onSair}>
      <PainelDeEntradas entraram={entradas.total} inscritos={pacote.participantes.length} portao={credenciamento.portao} />
      <StatusDaFila naFila={credenciamento.naFila} conexao={credenciamento.conexao} />
      <MensagemErro texto={credenciamento.erro} />
      <CampoTexto rotulo="Portão" dica="Aparece no relatório e para quem já entrou." value={credenciamento.portao} onChangeText={credenciamento.definirPortao} maxLength={40} />
      <Botao variante="secundario" icone="buscar" rotulo="Buscar pelo nome" onPress={onBuscar} />
      <UltimasEntradas entradas={entradas.ultimas} />
      <Paragrafo secundario>{listaBaixada(pacote.participantes.length, 'participante', 'participantes', pacote.geradoEm)}</Paragrafo>
      <Botao variante="texto" rotulo="Atualizar a lista" onPress={() => void credenciamento.sincronizar().then(credenciamento.baixarPacote)} />
      <Paragrafo secundario>Não saia da conta com check-ins na fila: eles só existem neste aparelho até serem enviados.</Paragrafo>
    </Tela>
  );
}
