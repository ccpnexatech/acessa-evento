/** O que uma tela pode pedir à moldura `Tela`. */
import type { ReactNode, RefObject } from 'react';
import type { ScrollViewInstance } from 'react-native';

export interface PropsTela {
  readonly titulo: string;
  /** Texto pequeno acima do título (nome do evento, passo 2 de 3). */
  readonly sobretitulo?: string;
  /** Frase logo abaixo do título. */
  readonly texto?: string;
  /** No lugar do título: uma capa que já traz o título como cabeçalho (página do evento). */
  readonly capa?: ReactNode;
  readonly rodape?: ReactNode;
  /** Mostra "Voltar" no topo. Sem ele, a tela é raiz (aba). */
  readonly voltar?: () => void;
  readonly rotuloVoltar?: string;
  /** Tela com Voltar que abre dentro de uma aba: sobra lugar para a navegação. */
  readonly naAba?: boolean;
  /** Ação à direita da barra do topo. */
  readonly acao?: ReactNode;
  /** Largura máxima do conteúdo em janela larga. Padrão: leitura (560 pt). */
  readonly largura?: 'leitura' | 'formulario' | 'cheia';
  /** Puxar para atualizar. Mantenha também um botão visível que faça o mesmo. */
  readonly aoAtualizar?: () => void;
  /** Mostra o giro do puxar enquanto a recarga corre. */
  readonly atualizando?: boolean;
  /** No lugar do título: o que fica ao lado do Voltar (o campo da busca). */
  readonly centro?: ReactNode;
  /** Acompanha a rolagem: a lista por dia usa para marcar o dia à vista. */
  readonly rolagem?: { readonly ref: RefObject<ScrollViewInstance | null>; readonly aoRolar: (distancia: number) => void };
  /** Faixa que fica presa no alto depois que a original saiu da tela. */
  readonly preso?: ReactNode;
  readonly children: ReactNode;
}
