import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useIngressos } from '../../features/inscricao/ProvedorIngressos';
import { TelaDesistir } from '../../features/participacao/TelaDesistir';
import { useState } from 'react';
import { useVoltar } from '../../shared/navegacao/useVoltar';
import { useParticipacao } from '../../shared/participacao/useParticipacao';

export default function Desistir() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { ingressos, atualizar } = useIngressos();
  const api = useParticipacao();
  const router = useRouter();
  const voltar = useVoltar('/ingresso');
  // Guarda o evento: depois de devolver, ele some da lista, mas a tela ainda agradece pelo nome.
  const [evento] = useState(() => ingressos.find((ingresso) => ingresso.evento.slug === slug)?.evento);
  if (!evento) return <Redirect href="/ingresso" />;
  return <TelaDesistir evento={evento} api={api} onDesistiu={() => void atualizar()} onVoltar={voltar} onVerEventos={() => router.navigate('/explorar')} />;
}
