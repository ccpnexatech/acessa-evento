/**
 * Anuncia ao leitor de tela quando o texto muda, sem anunciar na primeira vez.
 * Serve para passos que trocam o conteúdo sem trocar de tela.
 */
import { useEffect, useRef } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useAnunciarAoMudar(anuncio: string): void {
  const primeira = useRef(true);
  useEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    AccessibilityInfo.announceForAccessibility(anuncio);
  }, [anuncio]);
}
