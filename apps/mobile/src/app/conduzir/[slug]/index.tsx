import { useLocalSearchParams, useRouter } from 'expo-router';
import { EntradaDoEvento } from '../../../features/montagem/EntradaDoEvento';
import { useVoltar } from '../../../shared/navegacao/useVoltar';

export default function Painel() {
  const { slug, novo } = useLocalSearchParams<{ slug: string; novo?: string }>();
  const router = useRouter();
  return (
    <EntradaDoEvento novo={novo === '1'} onSair={useVoltar('/meus-eventos')}
      onIr={(tela) => router.push({ pathname: '/conduzir/[slug]/[tela]', params: { slug, tela } })} />
  );
}
