import { useMemo } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { TelaEvento } from '../../features/inscricao/TelaEvento';
import { apiInscricao } from '../../features/inscricao/api';
import { useIngressosOpcional } from '../../features/inscricao/ProvedorIngressos';
import { useSessao } from '../../shared/sessao/ProvedorSessao';
import { useParticipacao } from '../../shared/participacao/useParticipacao';
import { compartilharEvento } from '../../shared/compartilhar/evento';

/**
 * Página do evento com a navegação ligada. Serve à rota e à coluna da direita
 * do Explorar no dobrável aberto (ADR 0045), que passa o próprio "Fechar".
 */
export function PaginaDoEvento({ slug, onVoltar, rotuloVoltar }: { slug: string; onVoltar: () => void; rotuloVoltar?: string }) {
  const { estado, requisitar, lembrarDestino } = useSessao();
  const ingressos = useIngressosOpcional();
  const api = useMemo(() => apiInscricao(requisitar), [requisitar]);
  const participacao = useParticipacao();
  const router = useRouter();
  return (
    <TelaEvento
      slug={slug}
      api={api}
      jaInscrito={Boolean(ingressos?.ingressos.some((ingresso) => ingresso.evento.slug === slug))}
      onInscrever={() => {
        if (estado.tipo === 'logado') {
          router.push({ pathname: '/inscricao/[slug]', params: { slug } });
        } else {
          // Depois do código por e-mail, a pessoa volta direto para a inscrição.
          lembrarDestino(`/inscricao/${slug}`);
          router.push('/entrar');
        }
      }}
      onVerIngresso={() => router.navigate({ pathname: '/ingresso', params: { evento: slug } })}
      onVoltar={onVoltar}
      participacao={estado.tipo === 'logado' ? participacao : null}
      onPedirEntrada={() => { lembrarDestino(`/evento/${slug}`); router.push('/entrar'); }}
      onDenunciar={() => (estado.tipo === 'logado' ? router.push({ pathname: '/denunciar/[slug]', params: { slug } }) : router.push('/entrar'))}
      onCompartilhar={(evento) => void compartilharEvento(evento)}
      {...(rotuloVoltar ? { rotuloVoltar } : {})}
    />
  );
}

export default function Evento() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  return <PaginaDoEvento slug={String(slug)} onVoltar={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}
