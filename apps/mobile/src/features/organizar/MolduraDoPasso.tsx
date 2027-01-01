/** Uma pergunta por vez, com o ingresso se preenchendo em cima (ADR 0056). */
import type { ReactNode } from 'react';
import { Bilhete, Botao, MensagemErro, Tela, Titulo } from '@acessa-evento/ui';
import { bilheteDoRascunho } from './bilheteDoRascunho';
import type { RascunhoEvento } from './modelo';
import type { Erros } from './validacao';

export interface PropsPasso {
  readonly rascunho: RascunhoEvento;
  readonly erros: Erros;
  readonly mudar: (parte: Partial<RascunhoEvento>) => void;
}

interface Props {
  readonly pergunta: string;
  readonly rascunho: RascunhoEvento;
  readonly acao: string;
  /** No começo, o botão do topo fecha em vez de voltar. */
  readonly fecha: boolean;
  readonly enviando: boolean;
  readonly erro: string | null;
  readonly onContinuar: () => void;
  readonly onVoltar: () => void;
  readonly children: ReactNode;
}

export function MolduraDoPasso({ pergunta, rascunho, acao, fecha, enviando, erro, onContinuar, onVoltar, children }: Props) {
  const rodape = <Botao rotulo={acao} rotuloCarregando="Criando…" carregando={enviando} onPress={onContinuar} />;
  return (
    <Tela titulo={pergunta} capa={<><Bilhete {...bilheteDoRascunho(rascunho)} /><Titulo className="mt-2 px-1">{pergunta}</Titulo></>} largura="formulario" voltar={onVoltar} {...(fecha ? { rotuloVoltar: 'Fechar' } : {})} rodape={rodape}>
      {children}
      <MensagemErro texto={erro} />
    </Tela>
  );
}
