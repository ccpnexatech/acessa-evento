/** Moldura dos passos de "Montar meu evento": título, "passo N de 3", voltar e rodapé. */
import type { ReactNode } from 'react';
import { Tela } from '@acessa-evento/ui';
import type { Erros } from './validacao';
import type { RascunhoEvento } from './modelo';

export interface PropsPasso {
  readonly rascunho: RascunhoEvento;
  readonly erros: Erros;
  readonly mudar: (parte: Partial<RascunhoEvento>) => void;
  readonly onVoltar: () => void;
  readonly onContinuar: () => void;
}

interface Props {
  readonly titulo: string;
  readonly passo: number;
  readonly onVoltar: () => void;
  readonly rodape: ReactNode;
  readonly children: ReactNode;
}

export function MolduraDoPasso({ titulo, passo, onVoltar, rodape, children }: Props) {
  return (
    <Tela titulo={titulo} sobretitulo={`Montar meu evento, passo ${passo} de 3`} largura="formulario" voltar={onVoltar} rodape={rodape}>
      {children}
    </Tela>
  );
}
