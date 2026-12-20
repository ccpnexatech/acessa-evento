import { useRouter } from 'expo-router';
import { TelaTexto } from '../features/termos/TelaTexto';
import { PRIVACIDADE } from '../features/termos/textos';

export default function Privacidade() {
  const router = useRouter();
  return <TelaTexto documento={PRIVACIDADE} onVoltar={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}
