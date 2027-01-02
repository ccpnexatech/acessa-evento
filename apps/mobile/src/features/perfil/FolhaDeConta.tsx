/** Uma pergunta séria sobre a conta, por cima da tela que chamou: sair ou excluir. */
import type { ReactNode } from 'react';
import { FolhaEmJanela } from '@acessa-evento/ui';

interface Props {
  readonly aberta: boolean;
  readonly titulo: string;
  readonly texto: string;
  /** O caminho seguro vem primeiro e em preto. */
  readonly seguro: string;
  readonly outro: string;
  readonly erro?: string | null;
  readonly carregando?: boolean;
  /** Quando sair é o esperado, o botão preto é ele, e o de ficar é o discreto. */
  readonly sairPrimeiro?: boolean;
  readonly aoFicar: () => void;
  readonly aoSeguir: () => void;
  readonly children?: ReactNode;
}

export function FolhaDeConta({ aberta, titulo, texto, seguro, outro, erro = null, carregando = false, sairPrimeiro = false, aoFicar, aoSeguir, children }: Props) {
  const acoes = sairPrimeiro ? { botao: outro, aoConfirmar: aoSeguir, outro: seguro, aoOutro: aoFicar } : { botao: seguro, aoConfirmar: aoFicar, tirar: outro, aoTirar: aoSeguir };
  return (
    <FolhaEmJanela aberta={aberta} titulo={titulo} texto={texto} onFechar={aoFicar} erro={erro} carregando={carregando} {...acoes}>{children}</FolhaEmJanela>
  );
}
