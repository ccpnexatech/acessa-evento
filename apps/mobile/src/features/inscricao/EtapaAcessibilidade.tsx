/** Passo 2: recursos de acessibilidade, opcionais e com consentimento explícito. */
import type { ReactNode } from 'react';
import { Botao, CaixaMarcar, MensagemErro, Paragrafo, Tela } from '@acessa-evento/ui';
import { PEDIDOS_ACESSIBILIDADE } from './vocabularioDaInscricao';
import type { RecursoPedido } from './vocabularioDaInscricao';

interface Props {
  readonly cabecalho: ReactNode;
  readonly recursos: readonly RecursoPedido[];
  readonly aoMarcar: (recurso: RecursoPedido, marcado: boolean) => void;
  /** Ingresso de graça: este é o último passo, e o botão já garante a vaga. */
  readonly ultimo: boolean;
  readonly enviando: boolean;
  readonly erro: string | null;
  readonly aoContinuar: () => void;
}

export function EtapaAcessibilidade({ cabecalho, recursos, aoMarcar, ultimo, enviando, erro, aoContinuar }: Props) {
  return (
    <Tela titulo="O que ajuda você?" rodape={<Botao rotulo={ultimo ? 'Garantir meu ingresso' : 'Continuar'} rotuloCarregando="Garantindo…" carregando={enviando} onPress={aoContinuar} />}>
      {cabecalho}
      <Paragrafo secundario>É opcional. Ao marcar, você autoriza a organização a usar essa informação só para preparar o seu atendimento. Ela é apagada 30 dias depois do evento, e você pode pedir para apagar antes.</Paragrafo>
      {PEDIDOS_ACESSIBILIDADE.map((pedido) => (
        <CaixaMarcar key={pedido.valor} rotulo={pedido.rotulo} dica={pedido.dica} marcado={recursos.includes(pedido.valor)} onMudar={(marcado) => aoMarcar(pedido.valor, marcado)} />
      ))}
      <MensagemErro texto={ultimo ? erro : null} />
    </Tela>
  );
}
