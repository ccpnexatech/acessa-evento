/** Passo 2: recursos de acessibilidade, opcionais e com consentimento explícito. */
import type { ReactNode } from 'react';
import { Botao, CaixaMarcar, Paragrafo, Tela } from '@acessa-evento/ui';
import { PEDIDOS_ACESSIBILIDADE } from './vocabularioDaInscricao';
import type { RecursoPedido } from './vocabularioDaInscricao';

interface Props {
  readonly cabecalho: ReactNode;
  readonly recursos: readonly RecursoPedido[];
  readonly aoMarcar: (recurso: RecursoPedido, marcado: boolean) => void;
  readonly aoContinuar: () => void;
}

export function EtapaAcessibilidade({ cabecalho, recursos, aoMarcar, aoContinuar }: Props) {
  return (
    <Tela titulo="Precisa de algum recurso?" rodape={<Botao rotulo="Continuar" onPress={aoContinuar} />}>
      {cabecalho}
      <Paragrafo secundario>É opcional. Ao marcar, você autoriza a organização a usar essa informação só para preparar o seu atendimento. Ela é apagada 30 dias depois do evento, e você pode pedir para apagar antes.</Paragrafo>
      {PEDIDOS_ACESSIBILIDADE.map((pedido) => (
        <CaixaMarcar key={pedido.valor} rotulo={pedido.rotulo} dica={pedido.dica} marcado={recursos.includes(pedido.valor)} onMudar={(marcado) => aoMarcar(pedido.valor, marcado)} />
      ))}
    </Tela>
  );
}
