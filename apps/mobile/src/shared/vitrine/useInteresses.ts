/** Interesses guardados neste aparelho: `undefined` até ler o cofre; mudar já grava. */
import { useCallback, useEffect, useState } from 'react';
import type { Cofre } from '../armazenamento/cofre';
import { gravarInteresses, lerInteresses } from './interesses';
import type { Interesses } from './interesses';

export function useInteresses(cofre: Cofre) {
  const [interesses, setInteresses] = useState<Interesses | undefined>();
  useEffect(() => {
    let vivo = true;
    void lerInteresses(cofre).then((guardados) => vivo && setInteresses(guardados));
    return () => {
      vivo = false;
    };
  }, [cofre]);
  const reler = useCallback(() => void lerInteresses(cofre).then(setInteresses), [cofre]);
  const mudar = useCallback((novos: Interesses) => {
    setInteresses(novos);
    void gravarInteresses(cofre, novos).catch(() => undefined);
  }, [cofre]);
  return { interesses, mudar, reler };
}
