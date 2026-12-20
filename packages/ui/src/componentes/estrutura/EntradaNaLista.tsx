/**
 * Item que entra subindo de leve, um depois do outro, 20 ms de intervalo
 * (board "Movimento", mola suave). Com "reduzir movimento" ligado, aparece
 * direto. Só os dez primeiros esperam: o resto da lista não fica atrasado.
 */
import type { ReactNode } from 'react';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTema } from '../../tema/ProvedorKit.tsx';

const INTERVALO_MS = 20;
const ITENS_QUE_ESPERAM = 10;

export function EntradaNaLista({ indice, children }: { readonly indice: number; readonly children: ReactNode }) {
  const { reduzirMovimento } = useTema();
  const entrada = FadeInDown.delay(Math.min(indice, ITENS_QUE_ESPERAM) * INTERVALO_MS).springify().stiffness(180).damping(20);
  return <Animated.View entering={reduzirMovimento ? undefined : entrada}>{children}</Animated.View>;
}
