import { useVoltar } from '../shared/navegacao/useVoltar';
import { TelaTermos } from '../shared/termos/TelaTermos';

export default function Privacidade() {
  return <TelaTermos inicial="privacidade" onVoltar={useVoltar()} />;
}
