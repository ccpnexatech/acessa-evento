import { useRouter } from 'expo-router';
import { TelaAvisos } from '../features/participacao/TelaAvisos';
import { useVoltar } from '../shared/navegacao/useVoltar';
import { useParticipacao } from '../shared/participacao/useParticipacao';

export default function Avisos() {
  const router = useRouter();
  return <TelaAvisos api={useParticipacao()} onAbrir={(slug) => router.push({ pathname: '/evento/[slug]', params: { slug } })} onEscolher={() => router.push('/escolher-avisos')} onVoltar={useVoltar('/perfil')} />;
}
