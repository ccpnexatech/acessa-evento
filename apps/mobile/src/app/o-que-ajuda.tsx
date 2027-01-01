import { TelaOQueAjuda } from '../features/perfil/TelaOQueAjuda';
import { useVoltar } from '../shared/navegacao/useVoltar';
import { useSessao } from '../shared/sessao/ProvedorSessao';
import { useInteresses } from '../shared/vitrine/useInteresses';

export default function OQueAjuda() {
  const { interesses, mudar } = useInteresses(useSessao().cofre);
  return <TelaOQueAjuda interesses={interesses} onMudar={mudar} onVoltar={useVoltar('/perfil')} />;
}
