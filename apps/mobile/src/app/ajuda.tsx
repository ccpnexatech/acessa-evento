import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { TelaAjuda } from '../features/ajuda/TelaAjuda';
import type { Situacao } from '../features/ajuda/situacoes';
import { useVoltar } from '../shared/navegacao/useVoltar';

const CAMINHO: Readonly<Record<Situacao, Href>> = { ingresso: '/ingresso', lugar: '/', perdi: '/assistente', desistir: '/desistir' };

export default function Ajuda() {
  const router = useRouter();
  return <TelaAjuda onVoltar={useVoltar()} onEscrever={() => router.push('/assistente')} onResolver={(situacao) => router.navigate(CAMINHO[situacao])} />;
}
