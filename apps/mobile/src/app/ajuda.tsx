import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { FluxoAjuda } from '../features/ajuda/FluxoAjuda';
import type { Situacao } from '../features/ajuda/situacoes';
import { ingressoDeHoje } from '../features/inscricao/eventoDaVez';
import { useIngressosOpcional } from '../features/inscricao/ProvedorIngressos';
import { apiChamados } from '../shared/chamados/api';
import { hojeEmFortaleza } from '../shared/evento/bilhete';
import { useVoltar } from '../shared/navegacao/useVoltar';
import { useSessao } from '../shared/sessao/ProvedorSessao';
import { useInteresses } from '../shared/vitrine/useInteresses';

const CAMINHO: Readonly<Record<Situacao, Href>> = { ingresso: '/ingresso', lugar: '/', perdi: '/assistente', desistir: '/desistir' };

export default function Ajuda() {
  const router = useRouter();
  const { requisitar, cofre } = useSessao();
  const api = useMemo(() => apiChamados(requisitar), [requisitar]);
  const evento = ingressoDeHoje(useIngressosOpcional()?.ingressos ?? [], hojeEmFortaleza())?.evento ?? null;
  return <FluxoAjuda api={api} evento={evento} interesses={useInteresses(cofre).interesses} onVoltar={useVoltar()} onEscrever={() => router.push('/assistente')} onResolver={(situacao) => router.navigate(CAMINHO[situacao])} />;
}
