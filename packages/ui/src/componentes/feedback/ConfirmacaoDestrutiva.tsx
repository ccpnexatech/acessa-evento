/**
 * Confirmação de ação que não se desfaz (sair com fila pendente, excluir a
 * conta). Diz o que acontece e o que se perde; o botão de cancelar vem
 * primeiro e é o foco inicial, para um toque errado não custar dados.
 */
import type { ReactNode } from 'react';
import { FolhaEmJanela } from '../estrutura/FolhaEmJanela.tsx';

export interface PropsConfirmacao {
  readonly visivel: boolean;
  readonly titulo: string;
  readonly mensagem: string;
  readonly rotuloConfirmar: string;
  readonly rotuloCancelar?: string;
  readonly onConfirmar: () => void;
  readonly onCancelar: () => void;
  readonly carregando?: boolean;
  readonly children?: ReactNode;
}

export function ConfirmacaoDestrutiva({ visivel, titulo, mensagem, rotuloConfirmar, rotuloCancelar = 'Cancelar', onConfirmar, onCancelar, carregando = false, children }: PropsConfirmacao) {
  return (
    <FolhaEmJanela aberta={visivel} titulo={titulo} texto={mensagem} onFechar={onCancelar} botao={rotuloCancelar} aoConfirmar={onCancelar} tirar={rotuloConfirmar} aoTirar={onConfirmar} carregando={carregando}>
      {children}
    </FolhaEmJanela>
  );
}
