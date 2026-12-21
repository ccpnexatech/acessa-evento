/**
 * Tenta de novo sem ninguém pedir: sempre que o app volta para a frente e,
 * enquanto `semConexao` for verdade, a cada 30 segundos. A agenda, o leitor e
 * o credenciamento usam o mesmo ritmo.
 */
import { useEffect } from 'react';
import { AppState } from 'react-native';

const NOVA_TENTATIVA_MS = 30_000;

export function useTentarDeNovo(tentar: () => Promise<void>, semConexao: boolean) {
  useEffect(() => {
    const assinatura = AppState.addEventListener('change', (estadoDoApp) => {
      if (estadoDoApp === 'active') void tentar();
    });
    return () => assinatura.remove();
  }, [tentar]);

  useEffect(() => {
    if (!semConexao) return undefined;
    const intervalo = setInterval(() => void tentar(), NOVA_TENTATIVA_MS);
    return () => clearInterval(intervalo);
  }, [semConexao, tentar]);
}
