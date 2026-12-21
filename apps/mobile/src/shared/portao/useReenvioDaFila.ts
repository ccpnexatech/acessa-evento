/**
 * Reenvia a fila do portão sem ninguém pedir: quando o app volta para a
 * frente e, enquanto estiver sem internet com algo na fila, a cada 30 segundos.
 */
import { useEffect } from 'react';
import { AppState } from 'react-native';
import type { ConexaoDoPortao } from './fila';

const NOVA_TENTATIVA_MS = 30_000;

export function useReenvioDaFila(enviar: () => Promise<void>, naFila: number, conexao: ConexaoDoPortao) {
  useEffect(() => {
    const assinatura = AppState.addEventListener('change', (estadoDoApp) => {
      if (estadoDoApp === 'active') void enviar();
    });
    return () => assinatura.remove();
  }, [enviar]);

  useEffect(() => {
    if (!naFila || conexao !== 'offline') return undefined;
    const intervalo = setInterval(() => void enviar(), NOVA_TENTATIVA_MS);
    return () => clearInterval(intervalo);
  }, [naFila, conexao, enviar]);
}
