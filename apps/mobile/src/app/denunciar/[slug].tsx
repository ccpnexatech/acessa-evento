import { useLocalSearchParams } from 'expo-router';
import { TelaDenunciar } from '../../features/participacao/TelaDenunciar';
import { useVoltar } from '../../shared/navegacao/useVoltar';
import { useParticipacao } from '../../shared/participacao/useParticipacao';

export default function Denunciar() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <TelaDenunciar slug={String(slug)} api={useParticipacao()} onVoltar={useVoltar()} />;
}
