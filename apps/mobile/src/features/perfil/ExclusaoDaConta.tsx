/** Excluir a conta em duas perguntas: a primeira diz o que se perde; a segunda só fecha se o servidor confirmar. */
import { useState } from 'react';
import { FolhaDeConta } from './FolhaDeConta';
import { mensagemDoErro } from './modelo';

interface Props {
  readonly visivel: boolean;
  readonly onExcluirConta: () => Promise<void>;
  readonly aoFechar: () => void;
}

export function ExclusaoDaConta({ visivel, onExcluirConta, aoFechar }: Props) {
  const [certeza, setCerteza] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const fechar = () => { setErro(null); setCerteza(false); aoFechar(); };
  const confirmar = async () => {
    setErro(null);
    setExcluindo(true);
    try {
      await onExcluirConta();
      fechar();
    } catch (falha) {
      setErro(mensagemDoErro(falha, 'Não deu para excluir agora. Confira a internet e tente de novo.'));
    } finally {
      setExcluindo(false);
    }
  };
  if (!certeza) {
    return <FolhaDeConta aberta={visivel} titulo="Excluir a sua conta?" texto="Seus ingressos, a lista de eventos a que você foi e o que você pediu para participar são apagados. Não dá para voltar atrás." seguro="Manter a conta" outro="Continuar e excluir" aoFicar={fechar} aoSeguir={() => setCerteza(true)} />;
  }
  return (
    <FolhaDeConta aberta={visivel} titulo="Excluir agora?" texto="Os registros de compra ficam 5 anos sem o seu nome, e os de acesso 6 meses em sigilo, porque a lei exige. O resto some." seguro="Manter a conta" outro="Excluir a conta" erro={erro} carregando={excluindo} aoFicar={fechar} aoSeguir={() => void confirmar()} />
  );
}
