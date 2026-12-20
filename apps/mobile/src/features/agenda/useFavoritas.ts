/** Favoritas da agenda: marcam na hora, no aparelho, e vão para o servidor quando houver rede. */
import { useCallback, useState } from 'react';
import type { FavoritosOffline } from './sincronizacao';

export function useFavoritas(favoritos: FavoritosOffline, aoFicarSemRede: () => void) {
  const [favoritas, setFavoritas] = useState<ReadonlySet<string>>(new Set());
  const [pendentes, setPendentes] = useState(0);

  /** Abre com o que está guardado no aparelho. */
  const carregar = useCallback(async () => {
    setFavoritas(await favoritos.carregar());
    setPendentes(favoritos.pendentes);
  }, [favoritos]);

  /** Envia o que ficou pendente; sem rede, fica com a cópia local. Devolve quantas ainda faltam. */
  const sincronizar = useCallback(async () => {
    setFavoritas(await favoritos.sincronizar().catch(() => favoritos.carregar()));
    setPendentes(favoritos.pendentes);
    return favoritos.pendentes;
  }, [favoritos]);

  const alternar = useCallback(async (id: string) => {
    setFavoritas(await favoritos.alternar(id));
    setPendentes(favoritos.pendentes);
    try {
      setFavoritas(await favoritos.sincronizar());
      setPendentes(0);
    } catch {
      setPendentes(favoritos.pendentes);
      aoFicarSemRede();
    }
  }, [favoritos, aoFicarSemRede]);

  return { favoritas, pendentes, carregar, sincronizar, alternar };
}
