/** Passo 2: recursos de acessibilidade, opcionais e com consentimento explícito. */
import type { TopoDoPasso } from './topoDoPasso';
import { Bloco, Botao, Interruptor, MensagemErro, Paragrafo, Tela } from '@acessa-evento/ui';
import { PEDIDOS_ACESSIBILIDADE } from './vocabularioDaInscricao';
import type { RecursoPedido } from './vocabularioDaInscricao';

interface Props {
  readonly topo: TopoDoPasso;
  readonly recursos: readonly RecursoPedido[];
  readonly aoMarcar: (recurso: RecursoPedido, marcado: boolean) => void;
  /** Ingresso de graça: este é o último passo, e o botão já garante a vaga. */
  readonly ultimo: boolean;
  readonly enviando: boolean;
  readonly erro: string | null;
  readonly aoContinuar: () => void;
}

export function EtapaAcessibilidade({ topo, recursos, aoMarcar, ultimo, enviando, erro, aoContinuar }: Props) {
  return (
    <Tela {...topo} titulo="O que ajuda você?" rodape={<Botao rotulo={ultimo ? 'Garantir meu ingresso' : 'Continuar'} rotuloCarregando="Garantindo…" carregando={enviando} onPress={aoContinuar} />}>
      <Paragrafo secundario>É opcional. Ao marcar, você autoriza a organização a usar essa informação só para preparar o seu atendimento. Ela é apagada 30 dias depois do evento, e você pode pedir para apagar antes.</Paragrafo>
      <Bloco>
        {PEDIDOS_ACESSIBILIDADE.map((pedido) => (
          <Interruptor key={pedido.valor} rotulo={pedido.rotulo} dica={pedido.dica} ligado={recursos.includes(pedido.valor)} onMudar={(marcado) => aoMarcar(pedido.valor, marcado)} />
        ))}
      </Bloco>
      <MensagemErro texto={ultimo ? erro : null} />
    </Tela>
  );
}
