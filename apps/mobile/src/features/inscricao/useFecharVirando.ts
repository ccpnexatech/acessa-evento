/** Fechar o ingresso espera ele virar de volta; quem pediu menos movimento sai na hora. */
import { useEffect, useState } from 'react';
import { TEMPO_DO_INGRESSO, useTema } from '@acessa-evento/ui';

export function useFecharVirando(onFechar: () => void) {
  const { reduzirMovimento } = useTema();
  const [aberto, setAberto] = useState(true);
  useEffect(() => {
    if (aberto) return undefined;
    const relogio = setTimeout(onFechar, TEMPO_DO_INGRESSO);
    return () => clearTimeout(relogio);
  }, [aberto]);
  return { aberto, fechar: () => (reduzirMovimento ? onFechar() : setAberto(false)) };
}
