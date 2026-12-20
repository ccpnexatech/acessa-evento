import { useMemo } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { apiAreas } from '../../features/areas/api';
import { TelaHoje } from '../../features/areas/TelaHoje';
import { useSessao } from '../../shared/sessao/ProvedorSessao';

export default function Hoje() {
  // O botão de leitor só aparece para quem tem papel de portão (relatório F5); sem o parâmetro, fica oculto.
  const { slug, leitor } = useLocalSearchParams<{ slug: string; leitor?: string }>();
  const { requisitar } = useSessao();
  const router = useRouter();
  const api = useMemo(() => apiAreas(requisitar), [requisitar]);
  return <TelaHoje api={api} slug={slug} {...(leitor === '1' ? { onLeitor: () => router.push(`/leitor/${slug}`) } : {})} onVoltar={() => (router.canGoBack() ? router.back() : router.replace('/areas'))} />;
}
