import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { apiInscricao } from '../features/inscricao/api';
import { TelaBuscar } from '../features/inscricao/TelaBuscar';
import { useVoltar } from '../shared/navegacao/useVoltar';
import { useSessao } from '../shared/sessao/ProvedorSessao';

/** Procurar um evento; aberta também para quem não entrou. */
export default function Buscar() {
  const { requisitar, cofre } = useSessao();
  const router = useRouter();
  const api = useMemo(() => apiInscricao(requisitar), [requisitar]);
  return <TelaBuscar api={api} cofre={cofre} onAbrir={(slug) => router.push({ pathname: '/evento/[slug]', params: { slug } })} onVoltar={useVoltar('/explorar')} />;
}
