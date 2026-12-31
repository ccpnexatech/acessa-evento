import { useMemo } from 'react';
import { Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { TelaIngressos } from '../../features/inscricao/TelaIngressos';
import { aumentarBrilho } from '../../shared/aparelho/brilho';
import { API_URL } from '../../shared/config';
import { useParticipacao } from '../../shared/participacao/useParticipacao';

export default function Ingresso() {
  const router = useRouter();
  const { evento } = useLocalSearchParams<{ evento?: string }>();
  const participacao = useParticipacao();
  const caminhos = useMemo(() => ({
    participacao,
    onVerEvento: (slug: string) => router.push({ pathname: '/evento/[slug]', params: { slug } }),
    onDesistir: (slug: string) => router.push({ pathname: '/desistir/[slug]', params: { slug } }),
    onOpinar: (slug: string) => router.push({ pathname: '/opiniao/[slug]', params: { slug } }),
    onCertificado: (id: string) => void Linking.openURL(`${API_URL}/c/${id}`),
  }), [participacao, router]);
  return <TelaIngressos onVerEventos={() => router.push('/eventos')} aumentarBrilho={aumentarBrilho} caminhos={caminhos} {...(evento ? { evento } : {})} />;
}
