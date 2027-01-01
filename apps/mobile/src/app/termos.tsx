import { useVoltar } from '../shared/navegacao/useVoltar';
import { TelaTermos } from '../shared/termos/TelaTermos';

export default function Termos() {
  return <TelaTermos inicial="termos" onVoltar={useVoltar()} />;
}
