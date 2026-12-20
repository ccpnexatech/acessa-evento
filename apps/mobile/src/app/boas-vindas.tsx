import { useRouter } from 'expo-router';
import { FluxoBoasVindas } from '../features/abertura/FluxoBoasVindas';
import { useSessao } from '../shared/sessao/ProvedorSessao';

/** As boas-vindas de novo, abertas pelo Perfil: só os ajustes, sem a abertura. */
export default function BoasVindas() {
  const { cofre } = useSessao();
  const router = useRouter();
  const voltar = () => (router.canGoBack() ? router.back() : router.replace('/perfil'));
  return <FluxoBoasVindas cofre={cofre} rever onEntrar={voltar} onExplorar={voltar} />;
}
