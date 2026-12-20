import { useMemo } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { TelaEvento } from '../../features/inscricao/TelaEvento';
import { apiInscricao } from '../../features/inscricao/api';
import { useIngressosOpcional } from '../../features/inscricao/ProvedorIngressos';
import { useSessao } from '../../shared/sessao/ProvedorSessao';
import { compartilharEvento } from '../../shared/compartilhar/evento';

/**
 * Página do evento com a navegação ligada. Serve à rota e à coluna da direita
 * do Explorar no dobrável aberto (ADR 0045), que passa o próprio "Fechar".
 */
export function PaginaDoEvento({ slug: s, onVoltar, rotuloVoltar }: { slug: string; onVoltar: () => void; rotuloVoltar?: string }) {
  const { estado, requisitar, lembrarDestino } = useSessao();
  const ingressos = useIngressosOpcional();
  const api = useMemo(() => apiInscricao(requisitar), [requisitar]);
  const router = useRouter();
  return (
    <TelaEvento
      slug={s}
      api={api}
      jaInscrito={Boolean(ingressos?.ingressos.some((i) => i.evento.slug === s))}
      onInscrever={() => {
        if (estado.tipo === 'logado') {
          router.push({ pathname: '/inscricao/[slug]', params: { slug: s } });
        } else {
          // Depois do código por e-mail, a pessoa volta direto para a inscrição.
          lembrarDestino(`/inscricao/${s}`);
          router.push('/entrar');
        }
      }}
      onVerIngresso={() => router.navigate('/ingresso')}
      onVoltar={onVoltar}
      onCompartilhar={(e) => void compartilharEvento(e)}
      {...(rotuloVoltar ? { rotuloVoltar } : {})}
    />
  );
}

export default function Evento() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  return <PaginaDoEvento slug={String(slug)} onVoltar={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}
