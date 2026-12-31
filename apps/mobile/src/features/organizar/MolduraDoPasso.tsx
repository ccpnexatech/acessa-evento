/** Uma pergunta por vez, com o ingresso se preenchendo em cima (ADR 0056). */
import type { ReactNode } from 'react';
import { Bilhete, Botao, MensagemErro, Tela } from '@acessa-evento/ui';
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
  readonly passo: number;
  readonly total: number;
  readonly rascunho: RascunhoEvento;
  readonly acao: string;
  readonly enviando: boolean;
  readonly erro: string | null;
  readonly onContinuar: () => void;
  readonly onVoltar: () => void;
  readonly children: ReactNode;
}

export function MolduraDoPasso({ pergunta, passo, total, rascunho, acao, enviando, erro, onContinuar, onVoltar, children }: Props) {
  const rodape = <Botao rotulo={acao} rotuloCarregando="Criando…" carregando={enviando} onPress={onContinuar} />;
  return (
    <Tela titulo={pergunta} sobretitulo={`Pergunta ${passo} de ${total}`} largura="formulario" voltar={onVoltar} {...(passo === 1 ? { rotuloVoltar: 'Fechar' } : {})} rodape={rodape}>
      <Bilhete {...bilheteDoRascunho(rascunho)} />
      {children}
      <MensagemErro texto={erro} />
    </Tela>
  );
}
