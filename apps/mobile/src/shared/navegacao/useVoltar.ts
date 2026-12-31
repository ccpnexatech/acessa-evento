/** Voltar para a tela de antes; sem ela (link direto), vai para um lugar seguro. */
import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';

export function useVoltar(semAnterior: Href = '/'): () => void {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(semAnterior));
}
