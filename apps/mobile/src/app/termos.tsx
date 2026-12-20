import { useRouter } from 'expo-router';
import { TelaTexto } from '../features/termos/TelaTexto';
import { TERMOS } from '../features/termos/textos';

export default function Termos() {
  const router = useRouter();
  return <TelaTexto documento={TERMOS} onVoltar={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}
