/** Para onde voltar depois de entrar (ex.: a inscrição que pediu login). Lido uma vez só. */
import { useCallback, useRef } from 'react';

export function useDestinoGuardado() {
  const destino = useRef<string | null>(null);
  const lembrarDestino = useCallback((rota: string | null) => {
    destino.current = rota;
  }, []);
  const consumirDestino = useCallback(() => {
    const guardado = destino.current;
    destino.current = null;
    return guardado;
  }, []);
  return { lembrarDestino, consumirDestino };
}
