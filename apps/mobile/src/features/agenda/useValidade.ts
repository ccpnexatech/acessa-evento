/**
 * Diz se uma resposta que chegou ainda interessa: a tela continua aberta e o
 * evento é o mesmo. O evento da vez muda quando a pessoa pega ou devolve um ingresso.
 */
import { useCallback, useEffect, useRef } from 'react';

export function useValidade(slug: string): () => boolean {
  const vivo = useRef(true);
  const atual = useRef(slug);
  atual.current = slug;
  useEffect(() => {
    vivo.current = true;
    return () => { vivo.current = false; };
  }, []);
  return useCallback(() => vivo.current && atual.current === slug, [slug]);
}
