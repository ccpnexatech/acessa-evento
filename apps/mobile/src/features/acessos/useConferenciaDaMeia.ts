/** Marca a meia-entrada como conferida ou não apresentada. Precisa de internet; devolve o erro em texto. */
import { useCallback } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Requisitor } from '../../shared/api/cliente';
import type { PacoteAcessos } from './modelo';
import { comMeiaConferida, falhaDaConferencia } from './registro';
import type { ConferenciaDaMeia } from './registro';

export function useConferenciaDaMeia(requisitar: Requisitor, slug: string, setPacote: Dispatch<SetStateAction<PacoteAcessos | null>>) {
  return useCallback(async (meiaId: string, resultado: ConferenciaDaMeia): Promise<string | null> => {
    try {
      await requisitar('POST', `/acessos/${encodeURIComponent(slug)}/meias/${meiaId}/conferir`, { corpo: { resultado } });
      setPacote((anterior) => (anterior ? comMeiaConferida(anterior, meiaId, resultado) : anterior));
      return null;
    } catch (falha) {
      return falhaDaConferencia(falha);
    }
  }, [requisitar, slug, setPacote]);
}
