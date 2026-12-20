import { useRouter } from 'expo-router';
import { TelaTexto } from '../shared/termos/TelaTexto';
import { PRIVACIDADE } from '../shared/termos/textos';

export default function Privacidade() {
  const router = useRouter();
  return <TelaTexto documento={PRIVACIDADE} onVoltar={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}
