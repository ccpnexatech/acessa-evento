/** Repete um trabalho enquanto a tela está aberta e o app na frente: é assim que o chamado e a resposta aparecem sem puxar a tela. */
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

export function useDeTempoEmTempo(trabalho: () => void, intervalo: number, ligado = true): void {
  const atual = useRef(trabalho);
  atual.current = trabalho;
  useEffect(() => {
    if (!ligado) return undefined;
    const relogio = setInterval(() => { if (AppState.currentState !== 'background') atual.current(); }, intervalo);
    return () => clearInterval(relogio);
  }, [intervalo, ligado]);
}
