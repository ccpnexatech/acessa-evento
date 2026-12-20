/** Check-in manual: só depois de conferir um documento com foto. */
import { useState } from 'react';
import { Botao, CaixaMarcar, Paragrafo, Tela } from '@acessa-evento/ui';
import type { Participante } from './modelo';

interface Props {
  readonly participante: Participante;
  readonly onConfirmar: () => Promise<void>;
  readonly onVoltar: () => void;
}

export function TelaManual({ participante, onConfirmar, onVoltar }: Props) {
  const [conferido, setConferido] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const confirmar = async () => {
    if (!conferido) return setErro('Confira um documento com foto antes do check-in manual.');
    setEnviando(true);
    await onConfirmar();
  };
  const marcar = (marcado: boolean) => {
    setConferido(marcado);
    setErro(null);
  };
  const rodape = <Botao rotulo="Fazer check-in manual" rotuloCarregando="Registrando…" carregando={enviando} onPress={() => void confirmar()} />;
  return (
    <Tela titulo={participante.nome} rodape={rodape} voltar={onVoltar} rotuloVoltar="Voltar para a busca">
      <Paragrafo>{participante.tipo}</Paragrafo>
      <Paragrafo secundario>O check-in manual fica registrado com o seu nome.</Paragrafo>
      <CaixaMarcar rotulo="Conferi um documento com foto" marcado={conferido} onMudar={marcar} erro={erro} />
    </Tela>
  );
}
