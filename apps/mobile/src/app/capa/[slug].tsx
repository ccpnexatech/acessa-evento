import { useMemo } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { apiOrganizar } from '../../features/organizar/api';
import { TelaCapa } from '../../features/organizar/TelaCapa';
import { useSessao } from '../../shared/sessao/ProvedorSessao';

/** Foto da capa de um evento já criado (ADR 0048), aberta em "Minhas áreas". */
export default function Capa() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { requisitar } = useSessao();
  const router = useRouter();
  const api = useMemo(() => apiOrganizar(requisitar), [requisitar]);
  return <TelaCapa slug={String(slug)} api={api} onVoltar={() => (router.canGoBack() ? router.back() : router.replace('/areas'))} />;
}
