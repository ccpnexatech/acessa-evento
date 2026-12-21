/** Quem entrou para se inscrever volta direto para a inscrição que pediu o login. */
import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';

export function useVoltarAoDestino(logado: boolean, consumirDestino: () => string | null) {
  const router = useRouter();
  useEffect(() => {
    if (!logado) return;
    const destino = consumirDestino();
    if (destino) setTimeout(() => router.push(destino as Href), 0);
  }, [logado, consumirDestino, router]);
}
