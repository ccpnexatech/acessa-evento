/** Botão de sair com a confirmação; com entradas na fila, avisa quantas se perdem (relatório U4). */
import { useState } from 'react';
import { ConfirmacaoDestrutiva, Linha } from '@acessa-evento/ui';
import { avisoDeSaida } from './modelo';

interface Props {
  readonly contarPendentes?: () => Promise<number>;
  readonly onSair: () => void;
}

export function SaidaDaConta({ contarPendentes, onSair }: Props) {
  const [pendentes, setPendentes] = useState<number | null>(null);
  const pedirSaida = async () => setPendentes(await (contarPendentes?.() ?? Promise.resolve(0)).catch(() => 0));
  const aviso = avisoDeSaida(pendentes ?? 0);
  const sair = () => {
    setPendentes(null);
    onSair();
  };
  return (
    <>
      <Linha icone="sair" titulo="Sair da conta" onPress={() => void pedirSaida()} />
      <ConfirmacaoDestrutiva visivel={pendentes !== null} titulo={aviso.titulo} mensagem={aviso.mensagem} rotuloConfirmar={aviso.confirmar}
        rotuloCancelar={pendentes ? 'Ficar e enviar depois' : 'Cancelar'} onCancelar={() => setPendentes(null)} onConfirmar={sair} />
    </>
  );
}
