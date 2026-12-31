/** Seus dados (LGPD): baixar tudo, ler termos e privacidade, excluir a conta. */
import { useState } from 'react';
import { Bloco, Linha, MensagemErro, Secao } from '@acessa-evento/ui';
import { ExclusaoDaConta } from './ExclusaoDaConta';
import { mensagemDoErro } from './modelo';

export interface AcoesDosDados {
  readonly onBaixarDados?: () => Promise<void>;
  readonly onExcluirConta?: () => Promise<void>;
  readonly onTermos?: () => void;
  readonly onPrivacidade?: () => void;
}

export function SeusDados({ onBaixarDados, onExcluirConta, onTermos, onPrivacidade }: AcoesDosDados) {
  const [baixando, setBaixando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [excluir, setExcluir] = useState(false);
  if (!onBaixarDados && !onExcluirConta && !onTermos && !onPrivacidade) return null;
  const baixar = async () => {
    if (!onBaixarDados || baixando) return;
    setErro(null);
    setBaixando(true);
    try {
      await onBaixarDados();
    } catch (falha) {
      setErro(mensagemDoErro(falha, 'Não deu para baixar agora. Confira a internet e tente de novo.'));
    } finally {
      setBaixando(false);
    }
  };
  return (
    <Secao titulo="Seus dados">
      <Bloco>
        {onBaixarDados ? <Linha icone="baixar" titulo={baixando ? 'Preparando seus dados…' : 'Baixar meus dados'} descricao="Um arquivo com tudo o que guardamos sobre você" onPress={() => void baixar()} /> : null}
        {onTermos ? <Linha icone="documento" titulo="Termos de uso" onPress={onTermos} /> : null}
        {onPrivacidade ? <Linha icone="cadeado" titulo="Política de privacidade" onPress={onPrivacidade} /> : null}
        {onExcluirConta ? <Linha icone="excluir" titulo="Excluir minha conta" descricao="Apaga sua conta e seus ingressos" onPress={() => setExcluir(true)} /> : null}
      </Bloco>
      <MensagemErro texto={erro} />
      {onExcluirConta ? <ExclusaoDaConta visivel={excluir} onExcluirConta={onExcluirConta} aoFechar={() => setExcluir(false)} /> : null}
    </Secao>
  );
}
