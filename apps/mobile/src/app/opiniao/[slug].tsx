import { useLocalSearchParams } from 'expo-router';
import { TelaOpiniao } from '../../features/participacao/TelaOpiniao';
import { useVoltar } from '../../shared/navegacao/useVoltar';
import { useParticipacao } from '../../shared/participacao/useParticipacao';

export default function Opiniao() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <TelaOpiniao slug={String(slug)} api={useParticipacao()} onVoltar={useVoltar()} />;
}
