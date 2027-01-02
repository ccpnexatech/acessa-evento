import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { apiDeCriar } from '../features/montagem/apiDeCriar';
import { TelaCriar } from '../features/montagem/TelaCriar';
import { useVoltar } from '../shared/navegacao/useVoltar';
import { useSessao } from '../shared/sessao/ProvedorSessao';

export default function Organizar() {
  const { requisitar, estado } = useSessao();
  const api = useMemo(() => apiDeCriar(requisitar), [requisitar]);
  const router = useRouter();
  const nome = estado.tipo === 'logado' ? (estado.conta.nomeCracha ?? '') : '';
  return <TelaCriar api={api} quemCria={nome} onSair={useVoltar('/meus-eventos')} onCriado={(slug) => router.replace({ pathname: '/conduzir/[slug]', params: { slug, novo: '1' } })} />;
}
