import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { FluxoOrganizar } from '../features/organizar/FluxoOrganizar';
import { apiOrganizar } from '../features/organizar/api';
import { useVoltar } from '../shared/navegacao/useVoltar';
import { useSessao } from '../shared/sessao/ProvedorSessao';

export default function Organizar() {
  const { requisitar, estado } = useSessao();
  const api = useMemo(() => apiOrganizar(requisitar), [requisitar]);
  const router = useRouter();
  const nome = estado.tipo === 'logado' ? (estado.conta.nomeCracha ?? '') : '';
  return <FluxoOrganizar api={api} nomeDaPessoa={nome} onSair={useVoltar('/meus-eventos')} onPainel={(slug) => router.replace({ pathname: '/conduzir/[slug]', params: { slug } })} />;
}
