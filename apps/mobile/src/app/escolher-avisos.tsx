import { TelaEscolherAvisos } from '../features/participacao/TelaEscolherAvisos';
import { useVoltar } from '../shared/navegacao/useVoltar';
import { useSessao } from '../shared/sessao/ProvedorSessao';

export default function EscolherAvisos() {
  return <TelaEscolherAvisos cofre={useSessao().cofre} onVoltar={useVoltar('/avisos')} />;
}
