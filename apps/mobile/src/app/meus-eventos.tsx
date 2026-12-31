import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { TelaMeusEventos } from '../features/conducao/TelaMeusEventos';
import { useConducao } from '../features/conducao/useConducao';
import { useVoltar } from '../shared/navegacao/useVoltar';

export default function MeusEventos() {
  const router = useRouter();
  const api = useConducao();
  // Voltar do painel recarrega: o evento pode ter sido aberto, mudado ou cancelado lá.
  const [visita, setVisita] = useState(0);
  useFocusEffect(useCallback(() => setVisita((atual) => atual + 1), []));
  return <TelaMeusEventos key={visita} api={api} onCriar={() => router.push('/organizar')} onAbrir={(slug) => router.push({ pathname: '/conduzir/[slug]', params: { slug } })} onVoltar={useVoltar('/perfil')} />;
}
