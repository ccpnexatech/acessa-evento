/**
 * Faixa de largura da janela (ADR 0044). O layout decide pela largura que o
 * app tem agora, nunca pelo modelo do aparelho: o mesmo código serve celular,
 * iPhone Duo e Galaxy Z Fold (fechados ou abertos) e tablet.
 *
 * - compacta: < 600 pt (celular, dobrável fechado);
 * - media: 600 a 839 pt (dobrável aberto em pé);
 * - expandida: ≥ 840 pt (dobrável aberto deitado, tablet).
 *
 * A janela muda sem reiniciar o app quando o aparelho abre ou fecha, e o
 * `useWindowDimensions` avisa: a tela se recalcula sozinha.
 */
import { useWindowDimensions } from 'react-native';
import { tamanho } from '@acessa-evento/tokens';

export type Faixa = 'compacta' | 'media' | 'expandida';

/** Largura máxima de uma coluna de leitura: linhas longas cansam. */
export const LARGURA_LEITURA = 560;
/** Largura máxima de formulário: campo largo demais parece vazio. */
export const LARGURA_FORMULARIO = 480;

export function faixaDaLargura(largura: number): Faixa {
  if (largura >= tamanho.bpExpanded) return 'expandida';
  if (largura >= tamanho.bpMedium) return 'media';
  return 'compacta';
}

export function useFaixa(): Faixa {
  return faixaDaLargura(useWindowDimensions().width);
}
