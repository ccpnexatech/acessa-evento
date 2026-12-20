import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { FluxoOrganizar } from '../features/organizar/FluxoOrganizar';
import { apiOrganizar } from '../features/organizar/api';
import { useSessao } from '../shared/sessao/ProvedorSessao';

export default function Organizar() {
  const { requisitar } = useSessao();
  const api = useMemo(() => apiOrganizar(requisitar), [requisitar]);
  const router = useRouter();
  const sair = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return <FluxoOrganizar api={api} onSair={sair} onPainel={(slug) => router.replace({ pathname: '/hoje/[slug]', params: { slug } })} />;
}
