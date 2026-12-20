/** Liberação à mão: só depois de conferir um documento com foto. */
import { useState } from 'react';
import { Botao, CaixaMarcar, Paragrafo, Tela } from '@acessa-evento/ui';
import type { Credencial } from './modelo';
import { NOME_DA_CATEGORIA } from '../../shared/portao/rotulos';

interface Props {
  readonly credencial: Credencial;
  readonly onConfirmar: () => Promise<void>;
  readonly onVoltar: () => void;
}

export function TelaManual({ credencial, onConfirmar, onVoltar }: Props) {
  const [conferido, setConferido] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const confirmar = async () => {
    if (!conferido) return setErro('Confira um documento com foto antes de liberar à mão.');
    setEnviando(true);
    await onConfirmar();
  };
  const marcar = (marcado: boolean) => {
    setConferido(marcado);
    setErro(null);
  };
  const rodape = <Botao rotulo="Liberar à mão" rotuloCarregando="Registrando…" carregando={enviando} onPress={() => void confirmar()} />;
  return (
    <Tela titulo={credencial.nome} rodape={rodape} voltar={onVoltar} rotuloVoltar="Voltar para a busca">
      <Paragrafo>{NOME_DA_CATEGORIA[credencial.categoria] ?? credencial.categoria}</Paragrafo>
      <Paragrafo secundario>A liberação à mão fica registrada com o seu nome. A regra do ponto continua valendo.</Paragrafo>
      <CaixaMarcar rotulo="Conferi um documento com foto" marcado={conferido} onMudar={marcar} erro={erro} />
    </Tela>
  );
}
