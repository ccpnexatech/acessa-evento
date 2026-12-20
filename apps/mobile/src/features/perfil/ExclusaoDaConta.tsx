/** Confirmação para excluir a conta: a janela só fecha se o servidor confirmar. */
import { useState } from 'react';
import { ConfirmacaoDestrutiva, MensagemErro } from '@acessa-evento/ui';
import { mensagemDoErro } from './modelo';

interface Props {
  readonly visivel: boolean;
  readonly onExcluirConta: () => Promise<void>;
  readonly aoFechar: () => void;
}

export function ExclusaoDaConta({ visivel, onExcluirConta, aoFechar }: Props) {
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const fechar = () => { setErro(null); aoFechar(); };
  const confirmar = async () => {
    setErro(null);
    setExcluindo(true);
    try {
      await onExcluirConta();
      aoFechar();
    } catch (falha) {
      setErro(mensagemDoErro(falha, 'Não deu para excluir agora. Confira a internet e tente de novo.'));
    } finally {
      setExcluindo(false);
    }
  };
  return (
    <ConfirmacaoDestrutiva visivel={visivel} titulo="Excluir sua conta?" rotuloConfirmar="Excluir conta" carregando={excluindo} onCancelar={fechar} onConfirmar={() => void confirmar()}
      mensagem="Seus ingressos, inscrições e pedidos de acessibilidade são apagados e não dá para desfazer. Os registros de compra ficam 5 anos sem o seu nome, e os de acesso 6 meses em sigilo, porque a lei exige.">
      <MensagemErro texto={erro} />
    </ConfirmacaoDestrutiva>
  );
}
