/** Cada página vem da direita, como no protótipo; quem pediu menos movimento troca sem deslizar. Vale para toda pilha de telas do app. */
import { useTema } from '@acessa-evento/ui';

export function useOpcoesDaPilha() {
  const { reduzirMovimento } = useTema();
  return { headerShown: false, animation: reduzirMovimento ? 'none' : 'slide_from_right' } as const;
}
