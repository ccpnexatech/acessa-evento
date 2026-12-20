/**
 * Liga o "puxar para atualizar" da Tela (ADR 0047) a uma recarga. O giro só
 * aparece quando a pessoa puxou, não quando a busca recarrega sozinha.
 * Aceita a recarga do `useCarga` (sem promessa, acompanha `carregando`) ou uma
 * que devolve promessa (a agenda), que termina o giro quando resolve.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export function usePuxar(recarregar: () => void | Promise<void>, carregando = false) {
  const [puxou, setPuxou] = useState(false);
  const viuCarregar = useRef(false);

  useEffect(() => {
    if (!puxou) return;
    if (carregando) viuCarregar.current = true;
    else if (viuCarregar.current) {
      viuCarregar.current = false;
      setPuxou(false);
    }
  }, [puxou, carregando]);

  const aoAtualizar = useCallback(() => {
    viuCarregar.current = false;
    setPuxou(true);
    const resultado = recarregar();
    if (resultado instanceof Promise) void resultado.catch(() => undefined).finally(() => setPuxou(false));
  }, [recarregar]);

  return { aoAtualizar, atualizando: puxou };
}
